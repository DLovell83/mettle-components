import Paginate from '../../../src/services/paginate.js'

describe('Paginate', () => {

  let paginate

  beforeEach(() => {
    paginate = new Paginate()
  })

  describe('constructor', () => {

    it('should create an instance with default values', () => {
      expect(paginate).toBeDefined()
      expect(paginate.pageSize).toEqual(10)
      expect(paginate.pageList).toEqual([])
      expect(paginate.totalItems).toEqual(0)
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

    it('should reset all values to defaults', () => {
      paginate.pageList = [1, 2, 3, 4, 5]
      paginate.pageSize = 2
      paginate.currentPage = 3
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

    it('should clamp to 1 when set below 1', () => {
      paginate.pageList = [1, 2, 3, 4, 5]
      paginate.currentPage = -5
      expect(paginate.currentPage).toEqual(1)
    })

    it('should clamp to total pages when set above total pages', () => {
      paginate.pageList = [1, 2, 3, 4, 5]
      paginate.pageSize = 2
      paginate.currentPage = 100
      expect(paginate.currentPage).toEqual(3)
    })

    it('should set a valid page number correctly', () => {
      paginate.pageList = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
      paginate.pageSize = 2
      paginate.currentPage = 3
      expect(paginate.currentPage).toEqual(3)
    })

  })

  describe('pageSize', () => {

    it('should not update when set to 0 or negative', () => {
      paginate.pageSize = 5
      paginate.pageSize = 0
      expect(paginate.pageSize).toEqual(5)
      paginate.pageSize = -3
      expect(paginate.pageSize).toEqual(5)
    })

    it('should update when set to a positive value', () => {
      paginate.pageSize = 25
      expect(paginate.pageSize).toEqual(25)
    })

  })

  describe('pageList', () => {

    it('should update totalItems when pageList is set', () => {
      paginate.pageList = [10, 20, 30]
      expect(paginate.totalItems).toEqual(3)
    })

    it('should handle non-array values for totalItems', () => {
      paginate.pageList = null
      expect(paginate.totalItems).toEqual(0)
    })

  })

  describe('threshold', () => {

    it('should set and get threshold', () => {
      paginate.threshold = 20
      expect(paginate.threshold).toEqual(20)
    })

  })

  describe('currentList', () => {

    it('should return the correct slice for the current page', () => {
      paginate.pageList = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
      paginate.pageSize = 3
      paginate.currentPage = 2
      expect(paginate.currentList()).toEqual([4, 5, 6])
    })

    it('should return the last partial page correctly', () => {
      paginate.pageList = [1, 2, 3, 4, 5]
      paginate.pageSize = 3
      paginate.currentPage = 2
      expect(paginate.currentList()).toEqual([4, 5])
    })

    it('should return the first page by default', () => {
      paginate.pageList = [1, 2, 3, 4, 5]
      paginate.pageSize = 2
      expect(paginate.currentList()).toEqual([1, 2])
    })

  })

  describe('forward and back', () => {

    beforeEach(() => {
      paginate.pageList = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
      paginate.pageSize = 2
    })

    it('should navigate forward', () => {
      expect(paginate.currentPage).toEqual(1)
      paginate.forward()
      expect(paginate.currentPage).toEqual(2)
    })

    it('should navigate back', () => {
      paginate.currentPage = 3
      paginate.back()
      expect(paginate.currentPage).toEqual(2)
    })

    it('should not go below page 1 when navigating back', () => {
      paginate.currentPage = 1
      paginate.back()
      expect(paginate.currentPage).toEqual(1)
    })

    it('should not exceed total pages when navigating forward', () => {
      paginate.currentPage = 5
      paginate.forward()
      expect(paginate.currentPage).toEqual(5)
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
      paginate.pageList = [1, 2, 3, 4, 5, 6]
      paginate.pageSize = 2
    })

    it('should return true when more pages exist forward', () => {
      paginate.currentPage = 1
      expect(paginate.canNavigateForward()).toBeTrue()
    })

    it('should return false on the last page', () => {
      paginate.currentPage = 3
      expect(paginate.canNavigateForward()).toBeFalse()
    })

    it('should return false on the first page for back', () => {
      paginate.currentPage = 1
      expect(paginate.canNavigateBack()).toBeFalse()
    })

    it('should return true when previous pages exist', () => {
      paginate.currentPage = 2
      expect(paginate.canNavigateBack()).toBeTrue()
    })

  })

  describe('getSliceValues', () => {

    it('should return correct start and end for page 1', () => {
      paginate.pageList = [1, 2, 3, 4, 5]
      paginate.pageSize = 2
      paginate.currentPage = 1
      const { start, end } = paginate.getSliceValues()
      expect(start).toEqual(0)
      expect(end).toEqual(2)
    })

    it('should return correct start and end for a middle page', () => {
      paginate.pageList = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
      paginate.pageSize = 3
      paginate.currentPage = 2
      const { start, end } = paginate.getSliceValues()
      expect(start).toEqual(3)
      expect(end).toEqual(6)
    })

    it('should cap end at totalItems for the last page', () => {
      paginate.pageList = [1, 2, 3, 4, 5]
      paginate.pageSize = 3
      paginate.currentPage = 2
      const { start, end } = paginate.getSliceValues()
      expect(start).toEqual(3)
      expect(end).toEqual(5)
    })

  })

  describe('shouldPaginate', () => {

    it('should return true when totalItems exceeds threshold', () => {
      paginate.pageList = Array.from({ length: 15 }, (_, i) => i)
      paginate.threshold = 10
      expect(paginate.shouldPaginate()).toBeTrue()
    })

    it('should return false when totalItems is at or below threshold', () => {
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
        { name: 'Bob' }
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
        { name: 'Bob' }
      ]
      paginate.sortList('name', false)
      expect(paginate.pageList[0].name).toEqual('Charlie')
      expect(paginate.pageList[1].name).toEqual('Bob')
      expect(paginate.pageList[2].name).toEqual('Alice')
    })

    it('should sort numeric values correctly', () => {
      paginate.pageList = [
        { value: 10 },
        { value: 2 },
        { value: 100 }
      ]
      paginate.sortList('value', true)
      expect(paginate.pageList[0].value).toEqual(2)
      expect(paginate.pageList[1].value).toEqual(10)
      expect(paginate.pageList[2].value).toEqual(100)
    })

    it('should return the paginate instance for chaining', () => {
      paginate.pageList = [{ name: 'A' }, { name: 'B' }]
      const result = paginate.sortList('name')
      expect(result).toBe(paginate)
    })

  })

  describe('setPageByKeyValue', () => {

    it('should set the current page based on a matching key-value', () => {
      paginate.pageList = [
        { id: 1 }, { id: 2 }, { id: 3 },
        { id: 4 }, { id: 5 }, { id: 6 }
      ]
      paginate.pageSize = 2
      paginate.setPageByKeyValue('id', 5)
      expect(paginate.currentPage).toEqual(3)
    })

    it('should not change page if key-value is not found', () => {
      paginate.pageList = [{ id: 1 }, { id: 2 }]
      paginate.pageSize = 1
      paginate.currentPage = 1
      paginate.setPageByKeyValue('id', 999)
      expect(paginate.currentPage).toEqual(1)
    })

    it('should return the paginate instance for chaining', () => {
      paginate.pageList = [{ id: 1 }]
      const result = paginate.setPageByKeyValue('id', 1)
      expect(result).toBe(paginate)
    })

  })

})
