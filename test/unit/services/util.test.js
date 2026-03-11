
import Util  from '../../../src/services/util.js'

describe('Util', () => {

  describe('functions', () => {

    it('should calculate the byte unit', async () => {
      let value = Util.bytesToSize(2)
      expect(value).toEqual('2 Bytes')
      value = Util.bytesToSize(0)
      expect(value).toEqual('N/A')
    })

    it('should convert a base64 to an array buffer array', async () => {
      const value = Util.base64ToArrayBuffer('R0lGODlhAQABAAAAACw=')
      expect(value).toEqual([71,73,70,56,57,97,1,0,1,0,0,0,0,44])
    })

    it('should return filtered object', () => {
      const arr = [{ foo: 'bar', zar: 'foo'}]
      const exp = [{ zar: 'foo' }]
      expect(Util.filterArrObjByKeys(['zar'], arr)).toEqual(exp)
    })

    it('should return random number', () => {
      const num = Util.getRandomNumberBetween()
      expect(num).toBeGreaterThan(-1)
      expect(num).toBeLessThan(10)
    })

    it('should determine if a DOM element is ready', done => {
      const elem = document.createElement('div')

      Util.insertedDomReady(elem).then(() => {
        expect(elem.nodeType).toEqual(Node.ELEMENT_NODE)
        elem.remove()
        done()
      })

      document.body.appendChild(elem)
      elem.innerHTML = 'test'
    })

    it('should return a boolean for isFunction', () => {
      expect(Util.isFunction(Util.getRandomNumberBetween)).toBeTrue()
    })

    it('should parse a json', async () => {
      const parsed = await Util.parseJSON('{"a":1,"b":{"c":3}}')
      expect(parsed).toEqual(jasmine.any(Object))
    })

    it('should return safe html', () => {
      expect(Util.safeInnerHTML('<')).toEqual('&lt;')
      expect(Util.safeInnerHTML('"')).toEqual('&quot;')
      expect(Util.safeInnerHTML('\'')).toEqual('&#39;')
    })

    it('should return parsed html', () => {
      const html = Util.stringToHTML('<p>\\Foo B\ar</\p>')
      expect(html).toEqual('<p>\\Foo Bar</p>')
    })

    it('should safely stringify json objects (explicit indentation of 1)', async () => {
      const input = { a: 1, b: { c: 3 } }
      const output = '{\n "a": 1,\n "b": {\n  "c": 3\n }\n}'
      const test = await Util.stringifyJSON(input, 1)
      expect(test).toEqual(output)
    })

    it('should safely stringify json objects (default indentation of 2)', async () => {
      const input = { a: 1, b: { c: 3 } }
      const output = '{\n  "a": 1,\n  "b": {\n    "c": 3\n  }\n}'
      const test = await Util.stringifyJSON(input)
      expect(test).toEqual(output)
    })

    it('should safely stringify json objects (explicit no indentation)', async () => {
      const input = { a: 1, b: { c: 3 } }
      const output = '{"a":1,"b":{"c":3}}'
      const test = await Util.stringifyJSON(input, 0)
      expect(test).toEqual(output)
    })

    it('should truncate a string', async () => {
      const value = Util.truncate('abc123', 3)
      expect(value).toEqual('abc...')
    })

    it('should generate a unique id', async () => {
      const uuid = Util.uuid()
      expect(uuid).toEqual(jasmine.any(String))
    })

    it('should generate a hash code', () => {
      const code = Util.hashCode('test')
      expect(code).toEqual(jasmine.any(Number))
    })

    it('should interpolate a string with string literals', () => {
      const result = Util.interpolate('this is a ${test}', {test: 'working test'})
      expect(result).toEqual('this is a working test')
    })

    it('should call the downloadBlob when download function is executed', () => {
      spyOn(Util, 'downloadBlob')
      Util.download('filename', 'working text')
      expect(Util.downloadBlob).toHaveBeenCalled()
    })

    it('should decode HTML entities with allowHTML', () => {
      const result = Util.allowHTML('&lt;p&gt;Hello&lt;/p&gt;')
      expect(result).toEqual('<p>Hello</p>')
    })

    it('should return plain text unchanged with allowHTML', () => {
      const result = Util.allowHTML('plain text')
      expect(result).toEqual('plain text')
    })

    it('should handle empty string with allowHTML', () => {
      const result = Util.allowHTML('')
      expect(result).toEqual('')
    })

    it('should return true for non-empty objects with isNotEmptyObject', () => {
      expect(Util.isNotEmptyObject({ a: 1 })).toBeTruthy()
    })

    it('should return falsy for empty objects with isNotEmptyObject', () => {
      expect(Util.isNotEmptyObject({})).toBeFalsy()
    })

    it('should return falsy for non-objects with isNotEmptyObject', () => {
      expect(Util.isNotEmptyObject('string')).toBeFalsy()
      expect(Util.isNotEmptyObject(123)).toBeFalsy()
      expect(Util.isNotEmptyObject(null)).toBeFalsy()
    })

    it('should apply a function to all values in a flat object with mapRecursive', () => {
      const result = Util.mapRecursive({ a: 1, b: 2 }, val => val * 2)
      expect(result.a).toEqual(2)
      expect(result.b).toEqual(4)
    })

    it('should apply a function to nested object values with mapRecursive', () => {
      const result = Util.mapRecursive({ a: 1, b: { c: 3 } }, val => val * 10)
      expect(result.a).toEqual(10)
      expect(result.b.c).toEqual(30)
    })

    it('should apply a function to array values with mapRecursive', () => {
      const result = Util.mapRecursive([1, 2, 3], val => val + 1)
      expect(result).toEqual([2, 3, 4])
    })

    it('should handle a primitive value with mapRecursive', () => {
      const result = Util.mapRecursive(5, val => val * 2)
      expect(result).toEqual(10)
    })

    it('should handle null input with mapRecursive', () => {
      const result = Util.mapRecursive(null, val => val)
      expect(result).toBeNull()
    })

    it('should not transform function values with mapRecursive', () => {
      const fn = () => 'hello'
      const result = Util.mapRecursive(fn, val => val)
      expect(Util.isFunction(result)).toBeTrue()
    })

    it('should strip HTML tags with removeHTML', () => {
      const result = Util.removeHTML('<p>Hello <strong>World</strong></p>')
      expect(result).toEqual('Hello World')
    })

    it('should handle double-encoded HTML with removeHTML', () => {
      const result = Util.removeHTML('&lt;script&gt;alert("xss")&lt;/script&gt;')
      expect(result).not.toContain('<script>')
    })

    it('should return plain text unchanged with removeHTML', () => {
      const result = Util.removeHTML('plain text')
      expect(result).toEqual('plain text')
    })

    it('should create a deep copy of an object with safeCopy', () => {
      const original = { a: 1, b: { c: 2 } }
      const copy = Util.safeCopy(original)
      expect(copy).toEqual(original)
      copy.b.c = 99
      expect(original.b.c).toEqual(2)
    })

    it('should create a deep copy of an array with safeCopy', () => {
      const original = [1, { a: 2 }, [3, 4]]
      const copy = Util.safeCopy(original)
      expect(copy).toEqual(original)
      copy[1].a = 99
      expect(original[1].a).toEqual(2)
    })

    it('should return null or undefined as-is with safeCopy', () => {
      expect(Util.safeCopy(null)).toBeNull()
      expect(Util.safeCopy(undefined)).toBeUndefined()
    })

    it('should return a debounced function from debounceAnimation', () => {
      const fn = jasmine.createSpy('animCallback')
      const debounced = Util.debounceAnimation(fn)
      expect(Util.isFunction(debounced)).toBeTrue()
    })

    it('should return false for isFunction with non-function values', () => {
      expect(Util.isFunction('string')).toBeFalse()
      expect(Util.isFunction(123)).toBeFalse()
      expect(Util.isFunction(null)).toBeFalse()
      expect(Util.isFunction(undefined)).toBeFalse()
      expect(Util.isFunction({})).toBeFalse()
    })

  })
})
