import Paginate from '../../../src/services/paginate.js'

describe('Paginate', () => {

  let paginate

  beforeEach(() => {
    paginate = new Paginate()
  })

  describe('constructor', () => {

    it('should initialize with default values', () => {
      expect(paginate.pageSize).toEqual(10)
      expect(paginate.pageList).toEqual([])
      expect(paginate.totalItems).toEqual(0)
      expect(paginate.threshold).toEqual(10)
      expect(paginate.sortOrderASC).toBeTrue()
      expect(paginate.sortKey).toEqual('')
    })

    it('should accept a custom pageList and pageSize', () => {
      const list = [1, 2, 3, 4, 5]
      const p = new Paginate({ pageList: list, pageSize: 2 })
      expect(p.pageSize).toEqual(2)
      expect(p.pageList).toEqual(list)
      expect(p.totalItems).toEqual(5)
    })

    it('should handle no arguments gracefully', () => {
      const p = new Paginate()
      expect(p.pageSize).toEqual(10)
      expect(p.pageList).toEqual([])
    })

  })

  describe('reset', () => {

    it('should restore all properties to defaults', () => {
      paginate.pageList = [1, 2, 3]
      paginate.currentPage = 2
      paginate.threshold = 5
      paginate.reset()
      expect(paginate.pageSize).toEqual(10)
      expect(paginate.pageList).toEqual([])
      expect(paginate.totalItems).toEqual(0)
      expect(paginate.threshold).toEqual(10)
      expect(paginate.sortOrderASC).toBeTrue()
      expect(paginate.sortKey).toEqual('')
    })

  })

  describe('currentPage', () => {

    it('should clamp page below 1 to 1', () => {
      paginate.currentPage = -5
      expect(paginate.currentPage).toEqual(1)
    })

    it('should clamp page above total pages to total pages', () => {
      paginate.pageList = [1, 2, 3, 4, 5]
      paginate.pageSize = 2
      // totalPages = ceil(5/2) = 3
      paginate.currentPage = 100
      expect(paginate.currentPage).toEqual(3)
    })

    it('should allow setting a valid page', () => {
      paginate.pageList = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
      paginate.pageSize = 5
      paginate.currentPage = 2
      expect(paginate.currentPage).toEqual(2)
    })

    it('should truncate non-integer page values', () => {
      paginate.pageList = [1, 2, 3, 4, 5]
      paginate.pageSize = 2
      paginate.currentPage = 2.7
      expect(paginate.currentPage).toEqual(2)
    })

  })

  describe('pageSize', () => {

    it('should ignore zero or negative page sizes', () => {
      paginate.pageSize = 5
      paginate.pageSize = 0
      expect(paginate.pageSize).toEqual(5)
      paginate.pageSize = -3
      expect(paginate.pageSize).toEqual(5)
    })

    it('should update total pages when pageSize changes', () => {
      paginate.pageList = [1, 2, 3, 4, 5, 6]
      paginate.pageSize = 3
      // totalPages = ceil(6/3) = 2
      paginate.currentPage = 2
      expect(paginate.currentPage).toEqual(2)
      paginate.pageSize = 6
      // totalPages = ceil(6/6) = 1, currentPage should clamp
      expect(paginate.currentPage).toEqual(1)
    })

  })

  describe('pageList', () => {

    it('should update totalItems when pageList is set', () => {
      paginate.pageList = [10, 20, 30]
      expect(paginate.totalItems).toEqual(3)
    })

    it('should handle non-array as pageList gracefully', () => {
      paginate.pageList = null
      expect(paginate.totalItems).toEqual(0)
    })

  })

  describe('threshold', () => {

    it('should get and set threshold', () => {
      paginate.threshold = 25
      expect(paginate.threshold).toEqual(25)
    })

    it('should truncate non-integer threshold', () => {
      paginate.threshold = 7.9
      expect(paginate.threshold).toEqual(7)
    })

  })

  describe('currentList', () => {

    it('should return the items for the current page', () => {
      paginate.pageList = ['a', 'b', 'c', 'd', 'e']
      paginate.pageSize = 2
      paginate.currentPage = 1
      expect(paginate.currentList()).toEqual(['a', 'b'])
    })

    it('should return the correct items for the second page', () => {
      paginate.pageList = ['a', 'b', 'c', 'd', 'e']
      paginate.pageSize = 2
      paginate.currentPage = 2
      expect(paginate.currentList()).toEqual(['c', 'd'])
    })

    it('should return remaining items on the last page', () => {
      paginate.pageList = ['a', 'b', 'c', 'd', 'e']
      paginate.pageSize = 2
      paginate.currentPage = 3
      expect(paginate.currentList()).toEqual(['e'])
    })

    it('should return all items when pageSize exceeds list length', () => {
      paginate.pageList = ['a', 'b']
      paginate.pageSize = 10
      expect(paginate.currentList()).toEqual(['a', 'b'])
    })

  })

  describe('forward and back', () => {

    beforeEach(() => {
      paginate.pageList = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
      paginate.pageSize = 3
    })

    it('should advance to the next page', () => {
      expect(paginate.currentPage).toEqual(1)
      paginate.forward()
      expect(paginate.currentPage).toEqual(2)
    })

    it('should go back to the previous page', () => {
      paginate.currentPage = 3
      paginate.back()
      expect(paginate.currentPage).toEqual(2)
    })

    it('should not go below page 1', () => {
      paginate.currentPage = 1
      paginate.back()
      expect(paginate.currentPage).toEqual(1)
    })

    it('should not go above total pages', () => {
      // totalPages = ceil(10/3) = 4
      paginate.currentPage = 4
      paginate.forward()
      expect(paginate.currentPage).toEqual(4)
    })

    it('should return the paginate instance for chaining', () => {
      const result = paginate.forward()
      expect(result).toBe(paginate)
      const result2 = paginate.back()
      expect(result2).toBe(paginate)
    })

  })

  describe('canNavigateForward and canNavigateBack', () => {

    beforeEach(() => {
      paginate.pageList = [1, 2, 3, 4, 5]
      paginate.pageSize = 2
      // totalPages = 3
    })

    it('should return true when not on the last page', () => {
      paginate.currentPage = 1
      expect(paginate.canNavigateForward()).toBeTrue()
    })

    it('should return false when on the last page', () => {
      paginate.currentPage = 3
      expect(paginate.canNavigateForward()).toBeFalse()
    })

    it('should return false when on the first page', () => {
      paginate.currentPage = 1
      expect(paginate.canNavigateBack()).toBeFalse()
    })

    it('should return true when not on the first page', () => {
      paginate.currentPage = 2
      expect(paginate.canNavigateBack()).toBeTrue()
    })

  })

  describe('getSliceValues', () => {

    it('should return correct start and end for first page', () => {
      paginate.pageList = [1, 2, 3, 4, 5]
      paginate.pageSize = 2
      paginate.currentPage = 1
      expect(paginate.getSliceValues()).toEqual({ start: 0, end: 2 })
    })

    it('should return correct start and end for last page', () => {
      paginate.pageList = [1, 2, 3, 4, 5]
      paginate.pageSize = 2
      paginate.currentPage = 3
      expect(paginate.getSliceValues()).toEqual({ start: 4, end: 5 })
    })

  })

  describe('shouldPaginate', () => {

    it('should return true when totalItems exceeds threshold', () => {
      paginate.pageList = Array.from({ length: 15 }, (_, i) => i)
      paginate.threshold = 10
      expect(paginate.shouldPaginate()).toBeTrue()
    })

    it('should return false when totalItems is within threshold', () => {
      paginate.pageList = [1, 2, 3]
      paginate.threshold = 10
      expect(paginate.shouldPaginate()).toBeFalse()
    })

    it('should return false when totalItems equals threshold', () => {
      paginate.pageList = Array.from({ length: 10 }, (_, i) => i)
      paginate.threshold = 10
      expect(paginate.shouldPaginate()).toBeFalse()
    })

  })

  describe('sortList', () => {

    it('should sort an array of objects by key ascending', () => {
      paginate.pageList = [
        { name: 'Charlie' },
        { name: 'Alice' },
        { name: 'Bob' },
      ]
      paginate.sortList('name', true)
      expect(paginate.pageList[0].name).toEqual('Alice')
      expect(paginate.pageList[1].name).toEqual('Bob')
      expect(paginate.pageList[2].name).toEqual('Charlie')
    })

    it('should sort an array of objects by key descending', () => {
      paginate.pageList = [
        { name: 'Alice' },
        { name: 'Charlie' },
        { name: 'Bob' },
      ]
      paginate.sortList('name', false)
      expect(paginate.pageList[0].name).toEqual('Charlie')
      expect(paginate.pageList[1].name).toEqual('Bob')
      expect(paginate.pageList[2].name).toEqual('Alice')
    })

    it('should sort numerically when values are numbers', () => {
      paginate.pageList = [
        { value: 10 },
        { value: 2 },
        { value: 1 },
        { value: 20 },
      ]
      paginate.sortList('value', true)
      expect(paginate.pageList.map(item => item.value)).toEqual([1, 2, 10, 20])
    })

    it('should return the paginate instance for chaining', () => {
      paginate.pageList = [{ a: 1 }]
      const result = paginate.sortList('a')
      expect(result).toBe(paginate)
    })

  })

  describe('setPageByKeyValue', () => {

    beforeEach(() => {
      paginate.pageList = [
        { id: 1 },
        { id: 2 },
        { id: 3 },
        { id: 4 },
        { id: 5 },
      ]
      paginate.pageSize = 2
    })

    it('should set the current page based on matching key-value', () => {
      paginate.setPageByKeyValue('id', 3)
      // item at index 2, ceil((2+1)/2) = 2
      expect(paginate.currentPage).toEqual(2)
    })

    it('should set to last page for the last item', () => {
      paginate.setPageByKeyValue('id', 5)
      // item at index 4, ceil((4+1)/2) = 3
      expect(paginate.currentPage).toEqual(3)
    })

    it('should not change page when key-value is not found', () => {
      paginate.currentPage = 1
      paginate.setPageByKeyValue('id', 999)
      expect(paginate.currentPage).toEqual(1)
    })

    it('should return the paginate instance for chaining', () => {
      const result = paginate.setPageByKeyValue('id', 1)
      expect(result).toBe(paginate)
    })

  })

})
