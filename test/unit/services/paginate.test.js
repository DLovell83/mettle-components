
import Paginate from '../../../src/services/paginate.js'

describe('Paginate', () => {

  let paginate

  describe('constructor and defaults', () => {

    it('should initialize with default values when no options provided', () => {
      paginate = new Paginate()
      expect(paginate.pageSize).toEqual(10)
      expect(paginate.currentPage).toEqual(0)
      expect(paginate.totalItems).toEqual(0)
      expect(paginate.threshold).toEqual(10)
      expect(paginate.sortOrderASC).toBeTrue()
      expect(paginate.sortKey).toEqual('')
      expect(paginate.pageList).toEqual([])
    })

    it('should initialize with a custom pageList and pageSize', () => {
      const items = Array.from({ length: 25 }, (_, i) => i + 1)
      paginate = new Paginate({ pageList: items, pageSize: 5 })
      expect(paginate.pageSize).toEqual(5)
      expect(paginate.totalItems).toEqual(25)
      expect(paginate.currentPage).toEqual(1)
    })

    it('should handle non-integer pageSize by truncating to integer', () => {
      paginate = new Paginate({ pageSize: 7.9 })
      expect(paginate.pageSize).toEqual(7)
    })

  })

  describe('reset', () => {

    it('should reset all properties to their defaults', () => {
      const items = Array.from({ length: 20 }, (_, i) => i + 1)
      paginate = new Paginate({ pageList: items, pageSize: 5 })
      paginate.forward()
      paginate.reset()
      expect(paginate.currentPage).toEqual(0)
      expect(paginate.pageSize).toEqual(10)
      expect(paginate.totalItems).toEqual(0)
      expect(paginate.sortOrderASC).toBeTrue()
      expect(paginate.sortKey).toEqual('')
      expect(paginate.threshold).toEqual(10)
    })

  })

  describe('currentPage', () => {

    beforeEach(() => {
      const items = Array.from({ length: 30 }, (_, i) => i + 1)
      paginate = new Paginate({ pageList: items, pageSize: 10 })
    })

    it('should clamp currentPage to 1 when set below 1', () => {
      paginate.currentPage = -5
      expect(paginate.currentPage).toEqual(1)
    })

    it('should clamp currentPage to totalPages when set above total', () => {
      paginate.currentPage = 100
      expect(paginate.currentPage).toEqual(3)
    })

    it('should set currentPage to valid values within range', () => {
      paginate.currentPage = 2
      expect(paginate.currentPage).toEqual(2)
    })

  })

  describe('pageSize', () => {

    it('should not change pageSize when set to 0 or negative', () => {
      paginate = new Paginate({ pageSize: 5 })
      const originalSize = paginate.pageSize
      paginate.pageSize = 0
      expect(paginate.pageSize).toEqual(originalSize)
      paginate.pageSize = -3
      expect(paginate.pageSize).toEqual(originalSize)
    })

    it('should update pageSize and recalculate total pages', () => {
      const items = Array.from({ length: 20 }, (_, i) => i + 1)
      paginate = new Paginate({ pageList: items, pageSize: 10 })
      expect(paginate.currentList().length).toEqual(10)
      paginate.pageSize = 5
      expect(paginate.pageSize).toEqual(5)
      expect(paginate.currentList().length).toEqual(5)
    })

  })

  describe('pageList', () => {

    it('should set totalItems based on the array length', () => {
      paginate = new Paginate()
      paginate.pageList = [1, 2, 3, 4, 5]
      expect(paginate.totalItems).toEqual(5)
    })

    it('should handle non-array pageList by setting totalItems to 0', () => {
      paginate = new Paginate()
      paginate.pageList = 'not-an-array'
      expect(paginate.totalItems).toEqual(0)
    })

  })

  describe('threshold and shouldPaginate', () => {

    it('should return true when totalItems exceeds threshold', () => {
      const items = Array.from({ length: 15 }, (_, i) => i + 1)
      paginate = new Paginate({ pageList: items })
      paginate.threshold = 10
      expect(paginate.shouldPaginate()).toBeTrue()
    })

    it('should return false when totalItems does not exceed threshold', () => {
      const items = Array.from({ length: 5 }, (_, i) => i + 1)
      paginate = new Paginate({ pageList: items })
      paginate.threshold = 10
      expect(paginate.shouldPaginate()).toBeFalse()
    })

    it('should return false when totalItems equals threshold', () => {
      const items = Array.from({ length: 10 }, (_, i) => i + 1)
      paginate = new Paginate({ pageList: items })
      paginate.threshold = 10
      expect(paginate.shouldPaginate()).toBeFalse()
    })

  })

  describe('navigation', () => {

    beforeEach(() => {
      const items = Array.from({ length: 30 }, (_, i) => i + 1)
      paginate = new Paginate({ pageList: items, pageSize: 10 })
    })

    it('should navigate forward', () => {
      expect(paginate.currentPage).toEqual(1)
      paginate.forward()
      expect(paginate.currentPage).toEqual(2)
    })

    it('should navigate backward', () => {
      paginate.currentPage = 3
      paginate.back()
      expect(paginate.currentPage).toEqual(2)
    })

    it('should not navigate past the last page', () => {
      paginate.currentPage = 3
      paginate.forward()
      expect(paginate.currentPage).toEqual(3)
    })

    it('should not navigate before the first page', () => {
      paginate.currentPage = 1
      paginate.back()
      expect(paginate.currentPage).toEqual(1)
    })

    it('should report canNavigateForward correctly', () => {
      expect(paginate.canNavigateForward()).toBeTrue()
      paginate.currentPage = 3
      expect(paginate.canNavigateForward()).toBeFalse()
    })

    it('should report canNavigateBack correctly', () => {
      expect(paginate.canNavigateBack()).toBeFalse()
      paginate.currentPage = 2
      expect(paginate.canNavigateBack()).toBeTrue()
    })

    it('should return this for method chaining from forward and back', () => {
      const result = paginate.forward()
      expect(result).toBe(paginate)
      const result2 = paginate.back()
      expect(result2).toBe(paginate)
    })

  })

  describe('currentList and getSliceValues', () => {

    it('should return correct items for page 1', () => {
      const items = Array.from({ length: 25 }, (_, i) => i + 1)
      paginate = new Paginate({ pageList: items, pageSize: 10 })
      const list = paginate.currentList()
      expect(list).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
    })

    it('should return correct items for page 2', () => {
      const items = Array.from({ length: 25 }, (_, i) => i + 1)
      paginate = new Paginate({ pageList: items, pageSize: 10 })
      paginate.currentPage = 2
      const list = paginate.currentList()
      expect(list).toEqual([11, 12, 13, 14, 15, 16, 17, 18, 19, 20])
    })

    it('should return remaining items on the last page', () => {
      const items = Array.from({ length: 25 }, (_, i) => i + 1)
      paginate = new Paginate({ pageList: items, pageSize: 10 })
      paginate.currentPage = 3
      const list = paginate.currentList()
      expect(list).toEqual([21, 22, 23, 24, 25])
    })

    it('should return correct slice values', () => {
      const items = Array.from({ length: 25 }, (_, i) => i + 1)
      paginate = new Paginate({ pageList: items, pageSize: 10 })
      paginate.currentPage = 2
      const { start, end } = paginate.getSliceValues()
      expect(start).toEqual(10)
      expect(end).toEqual(20)
    })

    it('should clamp end to totalItems on the last page', () => {
      const items = Array.from({ length: 25 }, (_, i) => i + 1)
      paginate = new Paginate({ pageList: items, pageSize: 10 })
      paginate.currentPage = 3
      const { start, end } = paginate.getSliceValues()
      expect(start).toEqual(20)
      expect(end).toEqual(25)
    })

  })

  describe('sortList', () => {

    it('should sort array of objects by key in ascending order', () => {
      const items = [
        { name: 'Charlie', age: 30 },
        { name: 'Alice', age: 25 },
        { name: 'Bob', age: 35 },
      ]
      paginate = new Paginate({ pageList: items, pageSize: 10 })
      paginate.sortList('name', true)
      expect(paginate.pageList[0].name).toEqual('Alice')
      expect(paginate.pageList[1].name).toEqual('Bob')
      expect(paginate.pageList[2].name).toEqual('Charlie')
    })

    it('should sort array of objects by key in descending order', () => {
      const items = [
        { name: 'Alice', age: 25 },
        { name: 'Charlie', age: 30 },
        { name: 'Bob', age: 35 },
      ]
      paginate = new Paginate({ pageList: items, pageSize: 10 })
      paginate.sortList('name', false)
      expect(paginate.pageList[0].name).toEqual('Charlie')
      expect(paginate.pageList[1].name).toEqual('Bob')
      expect(paginate.pageList[2].name).toEqual('Alice')
    })

    it('should sort numerically when values are numbers', () => {
      const items = [
        { id: 10 },
        { id: 2 },
        { id: 1 },
        { id: 20 },
      ]
      paginate = new Paginate({ pageList: items, pageSize: 10 })
      paginate.sortList('id', true)
      expect(paginate.pageList[0].id).toEqual(1)
      expect(paginate.pageList[1].id).toEqual(2)
      expect(paginate.pageList[2].id).toEqual(10)
      expect(paginate.pageList[3].id).toEqual(20)
    })

    it('should return this for method chaining', () => {
      const items = [{ name: 'A' }, { name: 'B' }]
      paginate = new Paginate({ pageList: items })
      const result = paginate.sortList('name')
      expect(result).toBe(paginate)
    })

  })

  describe('setPageByKeyValue', () => {

    it('should navigate to the page containing the matched row', () => {
      const items = Array.from({ length: 30 }, (_, i) => ({ id: i + 1 }))
      paginate = new Paginate({ pageList: items, pageSize: 10 })
      paginate.setPageByKeyValue('id', 25)
      expect(paginate.currentPage).toEqual(3)
    })

    it('should navigate to page 1 when matching an item on the first page', () => {
      const items = Array.from({ length: 30 }, (_, i) => ({ id: i + 1 }))
      paginate = new Paginate({ pageList: items, pageSize: 10 })
      paginate.setPageByKeyValue('id', 5)
      expect(paginate.currentPage).toEqual(1)
    })

    it('should not change page when key value is not found', () => {
      const items = Array.from({ length: 30 }, (_, i) => ({ id: i + 1 }))
      paginate = new Paginate({ pageList: items, pageSize: 10 })
      paginate.currentPage = 2
      paginate.setPageByKeyValue('id', 999)
      expect(paginate.currentPage).toEqual(2)
    })

    it('should return this for method chaining', () => {
      const items = [{ id: 1 }, { id: 2 }]
      paginate = new Paginate({ pageList: items })
      const result = paginate.setPageByKeyValue('id', 1)
      expect(result).toBe(paginate)
    })

  })

  describe('edge cases', () => {

    it('should handle an empty pageList', () => {
      paginate = new Paginate({ pageList: [], pageSize: 10 })
      expect(paginate.totalItems).toEqual(0)
      expect(paginate.currentList()).toEqual([])
      expect(paginate.shouldPaginate()).toBeFalse()
    })

    it('should handle a single item', () => {
      paginate = new Paginate({ pageList: [42], pageSize: 10 })
      expect(paginate.totalItems).toEqual(1)
      expect(paginate.currentPage).toEqual(1)
      expect(paginate.currentList()).toEqual([42])
      expect(paginate.canNavigateForward()).toBeFalse()
      expect(paginate.canNavigateBack()).toBeFalse()
    })

    it('should handle pageSize equal to totalItems', () => {
      const items = Array.from({ length: 10 }, (_, i) => i + 1)
      paginate = new Paginate({ pageList: items, pageSize: 10 })
      expect(paginate.currentList()).toEqual(items)
      expect(paginate.canNavigateForward()).toBeFalse()
    })

    it('should handle pageSize of 1', () => {
      const items = [10, 20, 30]
      paginate = new Paginate({ pageList: items, pageSize: 1 })
      expect(paginate.currentList()).toEqual([10])
      paginate.forward()
      expect(paginate.currentList()).toEqual([20])
      paginate.forward()
      expect(paginate.currentList()).toEqual([30])
      expect(paginate.canNavigateForward()).toBeFalse()
    })

    it('should support chaining multiple navigation calls', () => {
      const items = Array.from({ length: 50 }, (_, i) => i + 1)
      paginate = new Paginate({ pageList: items, pageSize: 10 })
      paginate.forward().forward().forward()
      expect(paginate.currentPage).toEqual(4)
      paginate.back().back()
      expect(paginate.currentPage).toEqual(2)
    })

  })

})
