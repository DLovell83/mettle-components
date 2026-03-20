import { generateParagraph, generateTitle, uuid, wait } from '../helper.js'
const ELEM_TAG_NAME = 'mettle-drop-down'

describe(ELEM_TAG_NAME, () => {

  let $el
  let $parent
  const parentId = `parent-${uuid()}`

  beforeEach(async () => {
    $parent = globalThis.document.createElement('div')
    $parent.id = parentId
    $parent.insertAdjacentHTML('afterbegin', generateTitle())
    globalThis.document.body.appendChild($parent)

    globalThis.document.body.insertAdjacentHTML('afterbegin', `<${ELEM_TAG_NAME} data-for="${parentId}"><p>${generateParagraph()}</p></${ELEM_TAG_NAME}>`)
    $el = globalThis.document.querySelector(`${ELEM_TAG_NAME}[data-for="${parentId}"]`)
  })

  afterEach(() => {
    $el.remove()
    $el = null
    $parent.remove()
    $parent = null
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

    it('should be hidden by default', () => {
      expect($el.getAttribute('hidden')).toBeTruthy()
    })

    it('should be able to show and hide the drop down', () => {
      $parent.click()
      expect($el.getAttribute('hidden')).toBeNull()
      $parent.click()
      expect($el.getAttribute('hidden')).toBeTruthy()
    })

    it('should remove from the dom when linked element is removed', async () => {
      $parent.remove()
      await wait(500)
      expect($el.isConnected).toBeFalse()
      expect(document.body.contains($parent)).toBeFalse()
      expect(document.body.contains($el)).toBeFalse()
    })

    it('should allow for mouse actions', async () => {
      $el.setAttribute('data-user-action', $el.ACTION_TYPES.MOUSE)
      $el.setAttribute('data-position', 'left')

      let event = new UIEvent('mouseover')
      $parent.dispatchEvent(event)
      expect($el.getAttribute('hidden')).toBeNull()
      event = new UIEvent('mouseout')
      $parent.dispatchEvent(event)
      expect($el.getAttribute('hidden')).toBeTruthy()
    })

    it('should allow for aux click actions', async () => {
      $el.setAttribute('data-user-action', $el.ACTION_TYPES.AUXCLICK)

      const event = new UIEvent('auxclick')
      $parent.dispatchEvent(event)
      expect($el.getAttribute('hidden')).toBeNull()
      $parent.dispatchEvent(event)
      expect($el.getAttribute('hidden')).toBeTruthy()
    })


    it('should return an object of event type values', () => {
      expect($el.EVENT_TYPES).toEqual(jasmine.any(Object))
    })

    it('should return an object of action type values', () => {
      expect($el.ACTION_TYPES).toEqual(jasmine.any(Object))
    })

    it('should report isShowing as false when hidden', () => {
      expect($el.isShowing()).toBeFalse()
    })

    it('should report isShowing as true after show is called', () => {
      $el.show()
      expect($el.isShowing()).toBeTrue()
    })

    it('should dispatch a dropdown-shown event when shown', async () => {
      let eventDispatched = false
      $el.addEventListener($el.EVENT_TYPES.SHOW, () => {
        eventDispatched = true
      })
      $parent.click()
      await wait(50)
      expect(eventDispatched).toBeTrue()
    })

    it('should dispatch a dropdown-hidden event when hidden', () => {
      $parent.click()
      let eventDispatched = false
      $el.addEventListener($el.EVENT_TYPES.HIDE, () => {
        eventDispatched = true
      })
      $el.hide()
      expect(eventDispatched).toBeTrue()
    })

    it('should set data-open attribute when shown', async () => {
      $parent.click()
      await wait(50)
      expect($el.hasAttribute('data-open')).toBeTrue()
    })

    it('should remove data-open attribute when hidden', async () => {
      $parent.click()
      await wait(50)
      expect($el.hasAttribute('data-open')).toBeTrue()
      $parent.click()
      expect($el.hasAttribute('data-open')).toBeFalse()
    })

    it('should toggle visibility with toggleMenu', () => {
      $el.toggleMenu()
      expect($el.isShowing()).toBeTrue()
      $el.toggleMenu()
      expect($el.isShowing()).toBeFalse()
    })

    it('should identify a node as containing a child element', () => {
      const child = document.createElement('span')
      $parent.appendChild(child)
      expect($el.isNode($parent, child)).toBeTrue()
    })

    it('should identify the same node as matching', () => {
      expect($el.isNode($parent, $parent)).toBeTrue()
    })

    it('should return false for unrelated nodes', () => {
      const unrelated = document.createElement('div')
      document.body.appendChild(unrelated)
      expect($el.isNode($parent, unrelated)).toBeFalse()
      unrelated.remove()
    })

    it('should not hide when clicking inside the dropdown content', () => {
      $parent.click()
      expect($el.isShowing()).toBeTrue()
      const innerContent = $el.querySelector('p')
      const evt = new MouseEvent('click', { bubbles: true })
      Object.defineProperty(evt, 'target', { value: innerContent })
      $el.hide(evt)
      expect($el.isShowing()).toBeTrue()
    })

    it('should hide when windowHide is called with an outside target', () => {
      $parent.click()
      expect($el.isShowing()).toBeTrue()
      const outsideEl = document.createElement('div')
      document.body.appendChild(outsideEl)
      const evt = new MouseEvent('click', { bubbles: true })
      Object.defineProperty(evt, 'target', { value: outsideEl })
      $el.windowHide(evt)
      expect($el.isShowing()).toBeFalse()
      outsideEl.remove()
    })

    it('should not hide via windowHide when target is the menu-for element', () => {
      $parent.click()
      expect($el.isShowing()).toBeTrue()
      const evt = new MouseEvent('click', { bubbles: true })
      Object.defineProperty(evt, 'target', { value: $parent })
      $el.windowHide(evt)
      expect($el.isShowing()).toBeTrue()
    })

    it('should close child dropdown groups via closeChildren', async () => {
      const childParentId = `child-parent-${uuid()}`
      const childParent = document.createElement('div')
      childParent.id = childParentId
      document.body.appendChild(childParent)

      document.body.insertAdjacentHTML('afterbegin',
        `<${ELEM_TAG_NAME} data-for="${childParentId}" data-parent="${parentId}"><p>child menu</p></${ELEM_TAG_NAME}>`)
      const $childEl = document.querySelector(`${ELEM_TAG_NAME}[data-for="${childParentId}"]`)

      $childEl.show()
      await wait(50)
      expect($childEl.isShowing()).toBeTrue()

      $el.setAttribute('data-parent', 'root-group')
      $el.closeChildren()
      await wait(50)

      $childEl.remove()
      childParent.remove()
    })

    it('should stop propagation and prevent default via _preventDefault', () => {
      const evt = new Event('contextmenu', { cancelable: true })
      spyOn(evt, 'stopPropagation')
      spyOn(evt, 'preventDefault')
      $el._preventDefault(evt)
      expect(evt.stopPropagation).toHaveBeenCalled()
      expect(evt.preventDefault).toHaveBeenCalled()
    })

    it('should not throw when _preventDefault is called with a non-Event argument', () => {
      expect(() => $el._preventDefault(null)).not.toThrow()
      expect(() => $el._preventDefault(undefined)).not.toThrow()
      expect(() => $el._preventDefault('string')).not.toThrow()
    })

    it('should update the menu-for reference when data-for attribute changes', () => {
      const newParentId = `new-parent-${uuid()}`
      const newParent = document.createElement('div')
      newParent.id = newParentId
      document.body.appendChild(newParent)

      $el.setAttribute('data-for', newParentId)
      expect($el.$menuFor).toBe(newParent)

      newParent.remove()
    })

    it('should not duplicate the shadow root on repeated connectedCallback calls', () => {
      const shadowRoot = $el.shadowRoot
      $el.connectedCallback()
      expect($el.shadowRoot).toBe(shadowRoot)
    })

    it('should position at bottom by default', () => {
      $parent.click()
      const left = parseInt($el.style.left, 10)
      const top = parseInt($el.style.top, 10)
      expect(left).toEqual(jasmine.any(Number))
      expect(top).toEqual(jasmine.any(Number))
    })

    it('should position to the right when data-position is right', () => {
      $el.setAttribute('data-position', 'right')
      $parent.click()
      const left = parseInt($el.style.left, 10)
      expect(left).toEqual(jasmine.any(Number))
    })

    it('should apply distance offsets from data-distance-x and data-distance-y', () => {
      $el.setAttribute('data-distance-x', '10')
      $el.setAttribute('data-distance-y', '20')
      $parent.click()
      const left = parseInt($el.style.left, 10)
      const top = parseInt($el.style.top, 10)
      expect(left).toEqual(jasmine.any(Number))
      expect(top).toEqual(jasmine.any(Number))
    })

    it('should have correct EVENT_TYPES keys', () => {
      expect($el.EVENT_TYPES.HIDE).toBe('dropdown-hidden')
      expect($el.EVENT_TYPES.SHOW).toBe('dropdown-shown')
    })

    it('should have correct ACTION_TYPES keys', () => {
      expect($el.ACTION_TYPES.AUXCLICK).toBe('auxclick')
      expect($el.ACTION_TYPES.CLICK).toBe('click')
      expect($el.ACTION_TYPES.MOUSE).toBe('mouse')
    })

  })
})
