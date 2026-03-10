import Paginate from '../../../src/services/paginate.js'

describe('Paginate', () => {

  let paginate

  beforeEach(() => {
    paginate = new Paginate()
  })

  describe('constructor', () => {

    it('should create an instance with default values', () => {
      expect(paginate.pageSize).toBe(10)
      expect(paginate.currentPage).toBe(1)
      expect(paginate.totalItems).toBe(0)
      expect(paginate.pageList).toEqual([])
      expect(paginate.threshold).toBe(10)
    })

    it('should accept a custom pageList and pageSize', () => {
      const list = [1, 2, 3, 4, 5]
      const p = new Paginate({ pageList: list, pageSize: 2 })
      expect(p.pageSize).toBe(2)
      expect(p.pageList).toEqual(list)
      expect(p.totalItems).toBe(5)
    })

    it('should coerce pageSize to an integer', () => {
      const p = new Paginate({ pageSize: '5' })
      expect(p.pageSize).toBe(5)
    })

  })

  describe('reset', () => {

    it('should reset all properties to defaults', () => {
      paginate.pageList = [1, 2, 3]
      paginate.currentPage = 2
      paginate.threshold = 5
      paginate.reset()
      expect(paginate.currentPage).toBe(1)
      expect(paginate.pageSize).toBe(10)
      expect(paginate.pageList).toEqual([])
      expect(paginate.totalItems).toBe(0)
      expect(paginate.threshold).toBe(10)
      expect(paginate.sortOrderASC).toBeTrue()
      expect(paginate.sortKey).toBe('')
    })

  })

  describe('currentPage', () => {

    it('should clamp to 1 when set below 1', () => {
      paginate.pageList = [1, 2, 3, 4, 5]
      paginate.currentPage = -5
      expect(paginate.currentPage).toBe(1)
    })

    it('should clamp to 1 when set to 0', () => {
      paginate.pageList = [1, 2, 3, 4, 5]
      paginate.currentPage = 0
      expect(paginate.currentPage).toBe(1)
    })

    it('should clamp to total pages when set beyond total pages', () => {
      paginate.pageList = [1, 2, 3, 4, 5]
      paginate.pageSize = 2
      // totalPages = ceil(5/2) = 3
      paginate.currentPage = 100
      expect(paginate.currentPage).toBe(3)
    })

    it('should accept a valid page number', () => {
      paginate.pageList = Array.from({ length: 30 }, (_, i) => i)
      paginate.pageSize = 10
      paginate.currentPage = 2
      expect(paginate.currentPage).toBe(2)
    })

    it('should coerce non-numeric values to integers', () => {
      paginate.pageList = Array.from({ length: 30 }, (_, i) => i)
      paginate.currentPage = '2'
      expect(paginate.currentPage).toBe(2)
    })

  })

  describe('pageSize', () => {

    it('should not update when set to 0 or negative', () => {
      paginate.pageSize = 5
      expect(paginate.pageSize).toBe(5)
      paginate.pageSize = 0
      expect(paginate.pageSize).toBe(5)
      paginate.pageSize = -1
      expect(paginate.pageSize).toBe(5)
    })

    it('should recalculate total pages when page size changes', () => {
      paginate.pageList = Array.from({ length: 20 }, (_, i) => i)
      paginate.pageSize = 5
      // totalPages = ceil(20/5) = 4
      paginate.currentPage = 4
      expect(paginate.currentPage).toBe(4)

      paginate.pageSize = 10
      // totalPages = ceil(20/10) = 2, currentPage should clamp to 2
      expect(paginate.currentPage).toBe(2)
    })

  })

  describe('pageList', () => {

    it('should update totalItems when set', () => {
      paginate.pageList = [1, 2, 3]
      expect(paginate.totalItems).toBe(3)
    })

    it('should handle non-array values gracefully', () => {
      paginate.pageList = null
      expect(paginate.totalItems).toBe(0)
    })

  })

  describe('threshold', () => {

    it('should set and get threshold', () => {
      paginate.threshold = 20
      expect(paginate.threshold).toBe(20)
    })

    it('should coerce to integer', () => {
      paginate.threshold = '15'
      expect(paginate.threshold).toBe(15)
    })

  })

  describe('currentList', () => {

    it('should return the correct slice for the first page', () => {
      paginate.pageList = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
      paginate.pageSize = 5
      expect(paginate.currentList()).toEqual([1, 2, 3, 4, 5])
    })

    it('should return the correct slice for the second page', () => {
      paginate.pageList = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
      paginate.pageSize = 5
      paginate.currentPage = 2
      expect(paginate.currentList()).toEqual([6, 7, 8, 9, 10])
    })

    it('should return a partial page for the last page', () => {
      paginate.pageList = [1, 2, 3, 4, 5, 6, 7]
      paginate.pageSize = 5
      paginate.currentPage = 2
      expect(paginate.currentList()).toEqual([6, 7])
    })

    it('should return an empty array when pageList is empty', () => {
      paginate.pageList = []
      expect(paginate.currentList()).toEqual([])
    })

  })

  describe('forward and back navigation', () => {

    beforeEach(() => {
      paginate.pageList = Array.from({ length: 30 }, (_, i) => i)
      paginate.pageSize = 10
    })

    it('should move forward one page', () => {
      expect(paginate.currentPage).toBe(1)
      paginate.forward()
      expect(paginate.currentPage).toBe(2)
    })

    it('should move back one page', () => {
      paginate.currentPage = 3
      paginate.back()
      expect(paginate.currentPage).toBe(2)
    })

    it('should not go below page 1 when navigating back', () => {
      paginate.currentPage = 1
      paginate.back()
      expect(paginate.currentPage).toBe(1)
    })

    it('should not go beyond total pages when navigating forward', () => {
      paginate.currentPage = 3
      paginate.forward()
      expect(paginate.currentPage).toBe(3)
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
      paginate.pageList = Array.from({ length: 30 }, (_, i) => i)
      paginate.pageSize = 10
    })

    it('should return true when forward navigation is possible', () => {
      expect(paginate.canNavigateForward()).toBeTrue()
    })

    it('should return false when on the last page', () => {
      paginate.currentPage = 3
      expect(paginate.canNavigateForward()).toBeFalse()
    })

    it('should return false for back when on the first page', () => {
      expect(paginate.canNavigateBack()).toBeFalse()
    })

    it('should return true for back when not on the first page', () => {
      paginate.currentPage = 2
      expect(paginate.canNavigateBack()).toBeTrue()
    })

  })

  describe('getSliceValues', () => {

    it('should return correct start and end for the first page', () => {
      paginate.pageList = Array.from({ length: 25 }, (_, i) => i)
      paginate.pageSize = 10
      const { start, end } = paginate.getSliceValues()
      expect(start).toBe(0)
      expect(end).toBe(10)
    })

    it('should return correct start and end for a middle page', () => {
      paginate.pageList = Array.from({ length: 25 }, (_, i) => i)
      paginate.pageSize = 10
      paginate.currentPage = 2
      const { start, end } = paginate.getSliceValues()
      expect(start).toBe(10)
      expect(end).toBe(20)
    })

    it('should cap end at totalItems for the last page', () => {
      paginate.pageList = Array.from({ length: 25 }, (_, i) => i)
      paginate.pageSize = 10
      paginate.currentPage = 3
      const { start, end } = paginate.getSliceValues()
      expect(start).toBe(20)
      expect(end).toBe(25)
    })

  })

  describe('shouldPaginate', () => {

    it('should return true when totalItems exceeds threshold', () => {
      paginate.pageList = Array.from({ length: 15 }, (_, i) => i)
      paginate.threshold = 10
      expect(paginate.shouldPaginate()).toBeTrue()
    })

    it('should return false when totalItems equals threshold', () => {
      paginate.pageList = Array.from({ length: 10 }, (_, i) => i)
      paginate.threshold = 10
      expect(paginate.shouldPaginate()).toBeFalse()
    })

    it('should return false when totalItems is below threshold', () => {
      paginate.pageList = Array.from({ length: 5 }, (_, i) => i)
      paginate.threshold = 10
      expect(paginate.shouldPaginate()).toBeFalse()
    })

  })

  describe('sortList', () => {

    it('should sort an array of objects by key in ascending order', () => {
      paginate.pageList = [
        { name: 'Charlie' },
        { name: 'Alice' },
        { name: 'Bob' },
      ]
      paginate.sortList('name', true)
      expect(paginate.pageList[0].name).toBe('Alice')
      expect(paginate.pageList[1].name).toBe('Bob')
      expect(paginate.pageList[2].name).toBe('Charlie')
    })

    it('should sort an array of objects by key in descending order', () => {
      paginate.pageList = [
        { name: 'Alice' },
        { name: 'Charlie' },
        { name: 'Bob' },
      ]
      paginate.sortList('name', false)
      expect(paginate.pageList[0].name).toBe('Charlie')
      expect(paginate.pageList[1].name).toBe('Bob')
      expect(paginate.pageList[2].name).toBe('Alice')
    })

    it('should sort numerically when values are numbers', () => {
      paginate.pageList = [
        { value: 10 },
        { value: 2 },
        { value: 1 },
        { value: 20 },
      ]
      paginate.sortList('value', true)
      expect(paginate.pageList[0].value).toBe(1)
      expect(paginate.pageList[1].value).toBe(2)
      expect(paginate.pageList[2].value).toBe(10)
      expect(paginate.pageList[3].value).toBe(20)
    })

    it('should return the paginate instance for chaining', () => {
      paginate.pageList = [{ name: 'A' }]
      const result = paginate.sortList('name')
      expect(result).toBe(paginate)
    })

  })

  describe('setPageByKeyValue', () => {

    beforeEach(() => {
      paginate.pageList = Array.from({ length: 25 }, (_, i) => ({ id: i + 1 }))
      paginate.pageSize = 10
    })

    it('should set the current page containing the matched row', () => {
      paginate.setPageByKeyValue('id', 15)
      expect(paginate.currentPage).toBe(2)
    })

    it('should set to the first page for items in the first page range', () => {
      paginate.setPageByKeyValue('id', 5)
      expect(paginate.currentPage).toBe(1)
    })

    it('should set to the last page for items in the last page range', () => {
      paginate.setPageByKeyValue('id', 25)
      expect(paginate.currentPage).toBe(3)
    })

    it('should not change the page if key/value is not found', () => {
      paginate.currentPage = 2
      paginate.setPageByKeyValue('id', 999)
      expect(paginate.currentPage).toBe(2)
    })

    it('should return the paginate instance for chaining', () => {
      const result = paginate.setPageByKeyValue('id', 1)
      expect(result).toBe(paginate)
    })

  })

})
