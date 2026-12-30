// Group repeated axe review nodes by component and rendered paint, then sample
// the background at representative text locations for each route and width.
export function createContrastReview() {
  const grouped = new Map()
  const selectors = new Set()
  let occurrences = 0
  const unclassified = new Map()
  const screenshotFailures = []

  async function collect(page, scan) {
    const targets = scan.incomplete.find(({ id }) => id === 'color-contrast')?.targets ?? []
    if (!targets.length) return
    occurrences += targets.length
    for (const target of targets) selectors.add(JSON.stringify(target))

    const entries = await page.evaluate(async (targets) => {
      await document.fonts.ready
      const signature = (element) => {
        const style = getComputedStyle(element)
        const gradient = style.backgroundClip === 'text' ? style.backgroundImage : null
        let opacity = 1
        const layers = []
        for (let ancestor = element; ancestor; ancestor = ancestor.parentElement) {
          const css = getComputedStyle(ancestor)
          opacity *= Number(css.opacity)
          if (css.backgroundClip === 'text') continue
          const color = css.backgroundColor
          const image = css.backgroundImage
          if (color !== 'rgba(0, 0, 0, 0)' || image !== 'none') layers.push([color, image])
        }
        return { fill: style.webkitTextFillColor, gradient, opacity, layers, size: parseFloat(style.fontSize), weight: Number(style.fontWeight) }
      }

      return targets.map((target, index) => {
        const element = target.length === 1 && typeof target[0] === 'string' ? document.querySelector(target[0]) : null
        if (!element) return { index, samples: [] }
        const component = element.closest('dialog, header, footer, [role="navigation"], main section, .share-pin-card')
        const name = component?.id || component?.classList.value || component?.localName || 'page shell'
        const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
        const samples = []
        for (let text = walker.nextNode(); text; text = walker.nextNode()) {
          if (!text.data.trim()) continue
          const parent = text.parentElement
          if (!parent?.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue
          const range = document.createRange()
          range.selectNodeContents(text)
          const boxes = Array.from(range.getClientRects(), ({ x, y, width, height }) => ({
            x: x + scrollX, y: y + scrollY, width, height,
          })).filter(({ width, height }) => width >= 2 && height >= 2)
          if (boxes.length) samples.push({ boxes, ...signature(parent) })
        }
        return { index, name, samples }
      })
    }, targets)

    const pending = new Map()
    for (const { index, name, samples } of entries) {
      if (!samples.length) {
        const key = JSON.stringify(targets[index])
        unclassified.set(key, (unclassified.get(key) ?? 0) + 1)
        continue
      }
      for (const { boxes, size, weight, ...paint } of samples) {
        const threshold = size >= (weight >= 700 ? 18.6666 : 24) ? 3 : 4.5
        const key = JSON.stringify([name, threshold, paint])
        if (!grouped.has(key)) grouped.set(key, {
          component: name, threshold, paint, occurrences: 0, selectors: new Set(), layouts: new Set(), measurements: 0,
          lowest: null, example: null,
        })
        const group = grouped.get(key)
        group.occurrences++
        group.selectors.add(JSON.stringify(targets[index]))
        const example = { path: scan.path, state: scan.state, width: scan.width, selector: targets[index][0] }
        // Keep one sample per width and selector in each template, including
        // separate overlay states. Equivalent localized occurrences still
        // contribute to the inventory, without taking duplicate screenshots.
        const route = scan.path.match(/#\/[^#]+|^\/404\.html|^\/p\/.+/)?.[0] ?? 'home'
        const layout = JSON.stringify([route, scan.width, targets[index], name.includes('cookie-dialog') ? scan.state : ''])
        if (group.layouts.has(layout)) continue
        group.layouts.add(layout)
        pending.set(pending.size, { group, boxes, example })
      }
    }

    if (!pending.size) return
    const style = await page.addStyleTag({ content: '* { -webkit-text-fill-color: transparent !important; text-shadow: none !important }' })
    let screenshot
    try {
      await page.evaluate(async () => {
        const images = [...document.images].filter(image => image.checkVisibility())
        for (const image of images) image.loading = 'eager'
        await Promise.race([
          Promise.allSettled(images.map(image => image.decode())),
          new Promise(resolve => setTimeout(resolve, 2000)),
        ])
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      })
      screenshot = await page.screenshot({ fullPage: true, scale: 'css', timeout: 15_000 })
    } catch (error) {
      if (error.name !== 'TimeoutError') throw error
      screenshotFailures.push({ path: scan.path, state: scan.state, width: scan.width })
      return
    } finally {
      await style.evaluate(node => node.remove())
    }

    const measured = await page.evaluate(async ({ screenshot, samples }) => {
      const bytes = Uint8Array.from(atob(screenshot), code => code.charCodeAt(0))
      const image = await createImageBitmap(new Blob([bytes], { type: 'image/png' }))
      const ctx = new OffscreenCanvas(image.width, image.height).getContext('2d')
      ctx.drawImage(image, 0, 0)
      const data = ctx.getImageData(0, 0, image.width, image.height).data
      const linear = Array.from({ length: 256 }, (_, value) => {
        const channel = value / 255
        return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
      })
      const rgb = color => color.match(/[\d.]+/g)?.map(Number)
      const luminance = (r, g, b) => linear[r] * 0.2126 + linear[g] * 0.7152 + linear[b] * 0.0722
      return samples.map(({ boxes, paint }) => {
        const colors = paint.gradient ? [...paint.gradient.matchAll(/rgba?\([^)]+\)/g)].map(match => rgb(match[0])) : [rgb(paint.fill)]
        if (!colors.length || colors.some(color => !color || color.length < 3)) return null
        let minimum = Infinity
        for (const { x, y, width, height } of boxes) {
          for (let py = Math.max(0, Math.ceil(y + height * 0.25)); py < Math.min(image.height, y + height * 0.75); py += 3) {
            for (let px = Math.max(0, Math.ceil(x + 1)); px < Math.min(image.width, x + width - 1); px += 3) {
              const start = (py * image.width + px) * 4
              const red = data[start]
              const green = data[start + 1]
              const blue = data[start + 2]
              const bg = luminance(red, green, blue)
              for (const [r, g, b, alpha = 1] of colors) {
                const blend = alpha * paint.opacity
                const fg = luminance(Math.round(red + (r - red) * blend), Math.round(green + (g - green) * blend), Math.round(blue + (b - blue) * blend))
                minimum = Math.min(minimum, (Math.max(bg, fg) + 0.05) / (Math.min(bg, fg) + 0.05))
              }
            }
          }
        }
        return Number.isFinite(minimum) ? minimum : null
      })
    }, {
      screenshot: screenshot.toString('base64'),
      samples: [...pending.values()].map(({ group, boxes }) => ({ paint: group.paint, boxes })),
    })

    for (const [index, ratio] of measured.entries()) {
      if (ratio === null) continue
      const { group, example } = pending.get(index)
      group.measurements++
      if (group.lowest === null || ratio < group.lowest) {
        group.lowest = ratio
        group.example = example
      }
    }
  }

  function summary() {
    const groups = [...grouped.values()].map(({ selectors, layouts, ...summary }) => ({
      ...summary, selectors: [...selectors].map(value => JSON.parse(value)), layouts: layouts.size,
    }))
    return {
      occurrences, distinctSelectors: selectors.size,
      unclassified: [...unclassified].map(([selector, occurrences]) => ({ selector: JSON.parse(selector), occurrences })),
      screenshotFailures, groups,
    }
  }

  return { collect, summary }
}
