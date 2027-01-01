import { createServer } from 'vite'
import { chromium } from 'playwright-core'
const s = await createServer({
  server: { host: '127.0.0.1', port: 4198 },
  plugins: [
    {
      name: 'test',
      enforce: 'pre',
      transform(code, id) {
        if (id.endsWith('/main.ts'))
          return code + '\nObject.assign(window,{tick,p:player.position})'
      },
    },
  ],
})
await s.listen()
const b = await chromium.launch({
  channel: 'msedge',
  headless: true,
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const p = await b.newPage({ viewport: { width: 960, height: 600 } })
  p.on('pageerror', (e) => console.log(e.message))
  await p.goto(s.resolvedUrls.local[0])
  await p.waitForFunction(() => window.tick !== undefined)
  await p.waitForTimeout(900)
  await p.keyboard.press('f')
  if (await p.locator('#compare').count()) throw Error('Legacy camera still present')
  const sliders = p.locator('#sliders input')
  await sliders.first().fill('0.75')
  await p.locator('#defaults').click()
  if (await sliders.first().inputValue() !== '0.36') throw Error('Camera reset failed')
  await p.keyboard.press('f')
  await p.waitForTimeout(650)
  await p.screenshot({path:'preview.png'})
  await p.keyboard.press('m')
  await p.waitForTimeout(500)
  await p.screenshot({ path: 'overview.png' })
  await p.keyboard.press('m')
  console.log(
    await p.evaluate(() => {
      const move = (key, n) => {
        window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Key' + key }))
        for (let i = 0; i < n; i++) tick(1 / 60)
        window.dispatchEvent(new KeyboardEvent('keyup', { code: 'Key' + key }))
      }
      const use = () => window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE' }))
      move('W', 27)
      move('A', 45)
      use()
      move('D', 63)
      move('W', 20)
      use()
      move('S', 14)
      move('D', 45)
      use()
      move('A', 63)
      move('W', 20)
      use()
      move('D', 15)
      move('W', 59)
      move('D', 12)
      use()
      move('A', 17)
      move('S', 64)
      use()
      return [p.x, p.z, document.getElementById('count').textContent]
    }),
  )
  if ((await p.locator('#count').innerText()) !== '3/3') throw Error('Delivery failed')
  await p.keyboard.press('r')
  await p.waitForTimeout(800)
  console.log(await p.locator('#count').innerText())
} finally {
  await b.close()
  await s.close()
}

