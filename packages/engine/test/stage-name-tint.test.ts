// @vitest-environment jsdom
// A theme that draws its name tag names the tag's colour (`name-tint`); a
// speaker's own colour takes its place in the drawing and the background, so a
// drawn tag still shows who is talking.
import { describe, it, expect } from 'vitest'
import { DomRenderer } from '../src/stage'
import { readableOn, swapColor } from '../src/theme'

const skin = 'url("data:image/svg+xml,%3Csvg%3E%3Crect fill=\'%231f3a7a\'/%3E%3Crect fill=\'%231f3a7aff\'/%3E%3C/svg%3E")'

describe('swapColor / readableOn', () => {
  it('swaps a colour written out and percent-encoded, never the start of a longer one', () => {
    expect(swapColor(skin, '#1f3a7a', '#ff7eb6')).toBe(skin.replace("%231f3a7a'", "%23ff7eb6'"))
    expect(swapColor('linear-gradient(90deg,transparent 1cqh,#1F3A7A 1cqh)', '#1f3a7a', '#fff')).toBe('linear-gradient(90deg,transparent 1cqh,#fff 1cqh)')
    expect(swapColor('#000000 #000', '#000', '#123')).toBe('#000000 #123')
  })
  it('keeps the theme text colour while it reads, else white or near-black', () => {
    expect(readableOn('#1f3a7a', '#ffffff')).toBe('#ffffff')
    expect(readableOn('#ffe39a', '#ffffff')).toBe('#1d1b26')
    expect(readableOn('#7a1f1f', '#2b1111')).toBe('#ffffff')
    expect(readableOn('rgb(1,2,3)', '#ffffff')).toBe('#ffffff')
  })
})

describe('a tinted name tag', () => {
  const stage = (): DomRenderer => {
    const s = new DomRenderer(document.createElement('div'))
    s.setThemeBase({ 'name-skin': skin, 'name-bg': '#1f3a7a', 'name-color': '#ffffff', 'name-tint': '#1f3a7a' })
    return s
  }
  const tag = (s: DomRenderer): HTMLElement => s.root.querySelector<HTMLElement>('.nilvn-name')!

  it('draws the skin in the speaker colour, with readable text', () => {
    const s = stage()
    s.setName('Yuki', '#ffe39a')
    expect(tag(s).style.getPropertyValue('--nilvn-name-skin')).toContain('%23ffe39a')
    expect(tag(s).style.getPropertyValue('--nilvn-name-bg')).toBe('#ffe39a')
    expect(tag(s).style.getPropertyValue('--nilvn-name-color')).toBe('#1d1b26')
    expect(s.snapshot().nameColor).toBe('#ffe39a')
  })
  it('a speaker with no colour (narration) keeps the theme drawing', () => {
    const s = stage()
    s.setName('Yuki', '#ffe39a')
    s.setName('—')
    expect(tag(s).style.getPropertyValue('--nilvn-name-skin')).toBe('')
    expect(tag(s).style.getPropertyValue('--nilvn-name-bg')).toBe('')
  })
  it('re-tints when the theme changes under a shown tag', () => {
    const s = stage()
    s.setName('Yuki', '#ffe39a')
    s.setTheme({ 'name-tint': 'none' })
    expect(tag(s).style.getPropertyValue('--nilvn-name-skin')).toBe('')
    expect(tag(s).style.getPropertyValue('--nilvn-name-bg')).toBe('#ffe39a')
  })
})

describe('a title page over a busy picture', () => {
  it('dim lays a veil over the background (clamped to 0–1)', () => {
    const s = new DomRenderer(document.createElement('div'))
    s.chrome.showScreen('title', { buttons: [], background: 'url(x.png)', dim: 0.4 })
    expect(s.root.querySelector<HTMLElement>('.nilvn-screen')!.style.getPropertyValue('--screen-dim')).toBe('0.4')
    s.chrome.showScreen('title', { buttons: [], dim: 3 })
    expect(s.root.querySelector<HTMLElement>('.nilvn-screen')!.style.getPropertyValue('--screen-dim')).toBe('1')
  })
})

describe('the veil follows the words', () => {
  it('dark words get a light veil', () => {
    const s = new DomRenderer(document.createElement('div'))
    s.chrome.showScreen('title', { buttons: [], dim: 0.4, color: '#4a3550' })
    expect(s.root.querySelector<HTMLElement>('.nilvn-screen')!.style.getPropertyValue('--nilvn-screen-veil')).toBe('#fffafc')
    s.chrome.showScreen('title', { buttons: [], dim: 0.4, color: '#ffffff' })
    expect(s.root.querySelector<HTMLElement>('.nilvn-screen')!.style.getPropertyValue('--nilvn-screen-veil')).toBe('')
  })
})
