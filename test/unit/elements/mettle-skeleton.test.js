import { wait } from '../helper.js'
const ELEM_TAG_NAME = 'mettle-skeleton'

describe(ELEM_TAG_NAME, () => {

  let $el
  const elemTag = ELEM_TAG_NAME

  function generateSlot() {
    return `<area shape="rect" coords="10,250,600,40" />
    <area shape="circle" coords="10,0,30" />`.trim()
  }

  beforeEach(() => {
    $el = globalThis.document.createElement(elemTag)
    $el.insertAdjacentHTML('afterbegin', generateSlot())
    globalThis.document.body.appendChild($el)
  })

  afterEach(() => {
    $el.remove()
    $el = null
  })

  describe('interface', () => {

    it('should be defined', () => {
      expect($el).toBeDefined()
      expect(globalThis.customElements.get(ELEM_TAG_NAME)).toBeDefined()
    })

    it('should be an Element node', () => {
      expect($el.nodeType).toEqual(Node.ELEMENT_NODE)
    })

  })

  describe('component', () => {

    it('should able to set a shimmer', () => {
      $el.setAttribute('data-shimmer', 'true')
      const hasShimmer = $el.$container.classList.contains('shimmer')
      expect(hasShimmer).toBeTrue()
    })

    it('should remove shimmer when set to false', () => {
      $el.setAttribute('data-shimmer', 'true')
      expect($el.$container.classList.contains('shimmer')).toBeTrue()
      $el.setAttribute('data-shimmer', 'false')
      expect($el.$container.classList.contains('shimmer')).toBeFalse()
    })

    it('should not have shimmer by default', () => {
      expect($el.$container.classList.contains('shimmer')).toBeFalse()
    })

    it('should have a shadow root with a container element', () => {
      expect($el.shadowRoot).toBeDefined()
      expect($el.$container).toBeDefined()
      expect($el.$container.classList.contains('container')).toBeTrue()
    })

    it('should have observedAttributes that include data-shimmer', () => {
      const observed = $el.constructor.observedAttributes
      expect(observed).toContain('data-shimmer')
    })

  })

  describe('rendering', () => {

    it('should render rect shapes as linear-gradient backgrounds', async () => {
      const rectEl = globalThis.document.createElement(elemTag)
      rectEl.insertAdjacentHTML('afterbegin', '<area shape="rect" coords="10,100,600,40" />')
      globalThis.document.body.appendChild(rectEl)
      await wait(50)
      const containerStyle = rectEl.$containerStyle
      expect(containerStyle).toBeDefined()
      expect(containerStyle.style.backgroundImage).toContain('linear-gradient')
      expect(containerStyle.style.backgroundPosition).toContain('10px 100px')
      expect(containerStyle.style.backgroundSize).toContain('600px 40px')
      rectEl.remove()
    })

    it('should render circle shapes as radial-gradient backgrounds', async () => {
      const circEl = globalThis.document.createElement(elemTag)
      circEl.insertAdjacentHTML('afterbegin', '<area shape="circle" coords="20,30,25" />')
      globalThis.document.body.appendChild(circEl)
      await wait(50)
      const containerStyle = circEl.$containerStyle
      expect(containerStyle).toBeDefined()
      expect(containerStyle.style.backgroundImage).toContain('radial-gradient')
      expect(containerStyle.style.backgroundPosition).toContain('20px 30px')
      expect(containerStyle.style.backgroundSize).toContain('50px 50px')
      circEl.remove()
    })

    it('should render multiple shapes with combined background properties', async () => {
      const multiEl = globalThis.document.createElement(elemTag)
      multiEl.insertAdjacentHTML('afterbegin',
        '<area shape="rect" coords="10,100,600,40" /><area shape="circle" coords="5,5,20" />')
      globalThis.document.body.appendChild(multiEl)
      await wait(50)
      const containerStyle = multiEl.$containerStyle
      expect(containerStyle).toBeDefined()
      const bgImage = containerStyle.style.backgroundImage
      expect(bgImage).toContain('linear-gradient')
      expect(bgImage).toContain('radial-gradient')
      multiEl.remove()
    })

    it('should use the default color lightgray when no data-color is set', async () => {
      const defEl = globalThis.document.createElement(elemTag)
      defEl.insertAdjacentHTML('afterbegin', '<area shape="rect" coords="0,0,100,50" />')
      globalThis.document.body.appendChild(defEl)
      await wait(50)
      const bgImage = defEl.$containerStyle.style.backgroundImage
      expect(bgImage).toContain('lightgray')
      defEl.remove()
    })

    it('should use a custom data-color on the host element', async () => {
      const colorEl = globalThis.document.createElement(elemTag)
      colorEl.setAttribute('data-color', 'blue')
      colorEl.insertAdjacentHTML('afterbegin', '<area shape="rect" coords="0,0,100,50" />')
      globalThis.document.body.appendChild(colorEl)
      await wait(50)
      const bgImage = colorEl.$containerStyle.style.backgroundImage
      expect(bgImage).toContain('blue')
      colorEl.remove()
    })

    it('should allow individual area elements to override color with data-color', async () => {
      const overrideEl = globalThis.document.createElement(elemTag)
      overrideEl.setAttribute('data-color', 'blue')
      overrideEl.insertAdjacentHTML('afterbegin',
        '<area shape="rect" coords="0,0,100,50" data-color="red" />')
      globalThis.document.body.appendChild(overrideEl)
      await wait(50)
      const bgImage = overrideEl.$containerStyle.style.backgroundImage
      expect(bgImage).toContain('red')
      expect(bgImage).not.toContain('blue')
      overrideEl.remove()
    })

    it('should calculate container height from the maximum y + height', async () => {
      const sizeEl = globalThis.document.createElement(elemTag)
      sizeEl.insertAdjacentHTML('afterbegin',
        '<area shape="rect" coords="0,50,200,100" />')
      globalThis.document.body.appendChild(sizeEl)
      await wait(50)
      const height = sizeEl.$containerStyle.style.height
      expect(height).toEqual('150px')
      sizeEl.remove()
    })

    it('should calculate container width from the maximum x + width', async () => {
      const sizeEl = globalThis.document.createElement(elemTag)
      sizeEl.insertAdjacentHTML('afterbegin',
        '<area shape="rect" coords="30,0,200,50" />')
      globalThis.document.body.appendChild(sizeEl)
      await wait(50)
      const width = sizeEl.$containerStyle.style.width
      expect(width).toEqual('230px')
      sizeEl.remove()
    })

    it('should calculate circle dimensions as diameter (radius * 2)', async () => {
      const circEl = globalThis.document.createElement(elemTag)
      circEl.insertAdjacentHTML('afterbegin', '<area shape="circle" coords="0,0,40" />')
      globalThis.document.body.appendChild(circEl)
      await wait(50)
      expect(circEl.$containerStyle.style.backgroundSize).toContain('80px 80px')
      circEl.remove()
    })

    it('should ignore elements without a valid shape attribute', async () => {
      const ignoreEl = globalThis.document.createElement(elemTag)
      ignoreEl.insertAdjacentHTML('afterbegin',
        '<area shape="polygon" coords="0,0,100,50" /><div>not a shape</div>')
      globalThis.document.body.appendChild(ignoreEl)
      await wait(50)
      const bgImage = ignoreEl.$containerStyle.style.backgroundImage
      expect(bgImage).toBe('')
      ignoreEl.remove()
    })

    it('should ignore elements without coords attribute', async () => {
      const noCoordEl = globalThis.document.createElement(elemTag)
      noCoordEl.insertAdjacentHTML('afterbegin',
        '<area shape="rect" />')
      globalThis.document.body.appendChild(noCoordEl)
      await wait(50)
      const bgImage = noCoordEl.$containerStyle.style.backgroundImage
      expect(bgImage).toBe('')
      noCoordEl.remove()
    })

    it('should render with empty content and produce no background', async () => {
      const emptyEl = globalThis.document.createElement(elemTag)
      globalThis.document.body.appendChild(emptyEl)
      await wait(50)
      const bgImage = emptyEl.$containerStyle.style.backgroundImage
      expect(bgImage).toBe('')
      emptyEl.remove()
    })

  })

  describe('findCSSSelectorText', () => {

    it('should find an existing CSS selector in the shadow root', () => {
      const result = $el.findCSSSelectorText($el.shadowRoot, '.container')
      expect(result).toBeDefined()
      expect(result.selectorText).toEqual('.container')
    })

    it('should return undefined for a non-existent CSS selector', () => {
      const result = $el.findCSSSelectorText($el.shadowRoot, '.does-not-exist')
      expect(result).toBeUndefined()
    })

  })

})

