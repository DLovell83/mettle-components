import Paginate from '../../../src/services/paginate.js'

describe('Paginate', () => {

  describe('constructor', () => {

    it('should create an instance with default values', () => {
      const paginate = new Paginate()
      expect(paginate.currentPage).toBe(0)
      expect(paginate.pageSize).toBe(10)
      expect(paginate.totalItems).toBe(0)
      expect(paginate.pageList).toEqual([])
      expect(paginate.threshold).toBe(10)
    })

    it('should accept a custom pageList and pageSize', () => {
      const list = [1, 2, 3, 4, 5]
      const paginate = new Paginate({ pageList: list, pageSize: 2 })
      expect(paginate.pageSize).toBe(2)
      expect(paginate.totalItems).toBe(5)
      expect(paginate.pageList).toEqual(list)
    })

    it('should default pageSize to 10 if not provided', () => {
      const paginate = new Paginate({ pageList: [1, 2, 3] })
      expect(paginate.pageSize).toBe(10)
    })

  })

  describe('reset', () => {

    it('should reset all properties to defaults', () => {
      const paginate = new Paginate({ pageList: [1, 2, 3, 4, 5], pageSize: 2 })
      paginate.forward()
      paginate.reset()
      expect(paginate.currentPage).toBe(0)
      expect(paginate.pageSize).toBe(10)
      expect(paginate.sortOrderASC).toBe(true)
      expect(paginate.sortKey).toBe('')
      expect(paginate.threshold).toBe(10)
      expect(paginate.pageList).toEqual([])
      expect(paginate.totalItems).toBe(0)
    })

  })

  describe('currentPage', () => {

    it('should clamp to 1 when set below 1', () => {
      const paginate = new Paginate({ pageList: [1, 2, 3], pageSize: 1 })
      paginate.currentPage = -5
      expect(paginate.currentPage).toBe(1)
    })

    it('should clamp to total pages when set above total', () => {
      const paginate = new Paginate({ pageList: [1, 2, 3, 4, 5], pageSize: 2 })
      paginate.currentPage = 100
      expect(paginate.currentPage).toBe(3) // ceil(5/2) = 3
    })

    it('should allow setting a valid page number', () => {
      const paginate = new Paginate({ pageList: [1, 2, 3, 4, 5], pageSize: 2 })
      paginate.currentPage = 2
      expect(paginate.currentPage).toBe(2)
    })

    it('should coerce non-numeric values to integers', () => {
      const paginate = new Paginate({ pageList: [1, 2, 3], pageSize: 1 })
      paginate.currentPage = '2'
      expect(paginate.currentPage).toBe(2)
    })

  })

  describe('pageSize', () => {

    it('should not change if set to zero or negative', () => {
      const paginate = new Paginate({ pageList: [1, 2, 3], pageSize: 5 })
      paginate.pageSize = 0
      expect(paginate.pageSize).toBe(5)
      paginate.pageSize = -3
      expect(paginate.pageSize).toBe(5)
    })

    it('should update total pages when changed', () => {
      const paginate = new Paginate({ pageList: [1, 2, 3, 4, 5, 6], pageSize: 3 })
      expect(paginate.canNavigateForward()).toBe(true) // 2 pages
      paginate.pageSize = 6
      expect(paginate.canNavigateForward()).toBe(false) // 1 page
    })

  })

  describe('pageList', () => {

    it('should update totalItems when setting a new list', () => {
      const paginate = new Paginate()
      expect(paginate.totalItems).toBe(0)
      paginate.pageList = [1, 2, 3, 4]
      expect(paginate.totalItems).toBe(4)
    })

    it('should handle non-array values gracefully', () => {
      const paginate = new Paginate()
      paginate.pageList = null
      expect(paginate.totalItems).toBe(0)
    })

  })

  describe('threshold', () => {

    it('should get and set threshold', () => {
      const paginate = new Paginate()
      paginate.threshold = 20
      expect(paginate.threshold).toBe(20)
    })

  })

  describe('currentList', () => {

    it('should return the items for the current page', () => {
      const list = [1, 2, 3, 4, 5, 6, 7]
      const paginate = new Paginate({ pageList: list, pageSize: 3 })
      expect(paginate.currentList()).toEqual([1, 2, 3])
    })

    it('should return items for page 2', () => {
      const list = [1, 2, 3, 4, 5, 6, 7]
      const paginate = new Paginate({ pageList: list, pageSize: 3 })
      paginate.currentPage = 2
      expect(paginate.currentList()).toEqual([4, 5, 6])
    })

    it('should return remaining items on the last page', () => {
      const list = [1, 2, 3, 4, 5, 6, 7]
      const paginate = new Paginate({ pageList: list, pageSize: 3 })
      paginate.currentPage = 3
      expect(paginate.currentList()).toEqual([7])
    })

    it('should return all items if page size is larger than list', () => {
      const list = [1, 2, 3]
      const paginate = new Paginate({ pageList: list, pageSize: 10 })
      expect(paginate.currentList()).toEqual([1, 2, 3])
    })

  })

  describe('navigation', () => {

    it('should navigate forward', () => {
      const paginate = new Paginate({ pageList: [1, 2, 3, 4, 5], pageSize: 2 })
      expect(paginate.currentPage).toBe(1)
      paginate.forward()
      expect(paginate.currentPage).toBe(2)
    })

    it('should navigate backward', () => {
      const paginate = new Paginate({ pageList: [1, 2, 3, 4, 5], pageSize: 2 })
      paginate.currentPage = 3
      paginate.back()
      expect(paginate.currentPage).toBe(2)
    })

    it('should not go below page 1 when navigating back', () => {
      const paginate = new Paginate({ pageList: [1, 2, 3], pageSize: 2 })
      paginate.back()
      expect(paginate.currentPage).toBe(1)
    })

    it('should not exceed total pages when navigating forward', () => {
      const paginate = new Paginate({ pageList: [1, 2, 3], pageSize: 2 })
      paginate.forward()
      paginate.forward()
      paginate.forward()
      expect(paginate.currentPage).toBe(2) // ceil(3/2) = 2
    })

    it('should return the instance for chaining (forward)', () => {
      const paginate = new Paginate({ pageList: [1, 2, 3, 4, 5], pageSize: 1 })
      const result = paginate.forward()
      expect(result).toBe(paginate)
    })

    it('should return the instance for chaining (back)', () => {
      const paginate = new Paginate({ pageList: [1, 2, 3, 4, 5], pageSize: 1 })
      paginate.currentPage = 3
      const result = paginate.back()
      expect(result).toBe(paginate)
    })

  })

  describe('canNavigateForward', () => {

    it('should return true when not on the last page', () => {
      const paginate = new Paginate({ pageList: [1, 2, 3], pageSize: 1 })
      expect(paginate.canNavigateForward()).toBe(true)
    })

    it('should return false when on the last page', () => {
      const paginate = new Paginate({ pageList: [1, 2, 3], pageSize: 1 })
      paginate.currentPage = 3
      expect(paginate.canNavigateForward()).toBe(false)
    })

  })

  describe('canNavigateBack', () => {

    it('should return false when on the first page', () => {
      const paginate = new Paginate({ pageList: [1, 2, 3], pageSize: 1 })
      expect(paginate.canNavigateBack()).toBe(false)
    })

    it('should return true when not on the first page', () => {
      const paginate = new Paginate({ pageList: [1, 2, 3], pageSize: 1 })
      paginate.currentPage = 2
      expect(paginate.canNavigateBack()).toBe(true)
    })

  })

  describe('getSliceValues', () => {

    it('should return correct start and end for page 1', () => {
      const paginate = new Paginate({ pageList: [1, 2, 3, 4, 5], pageSize: 2 })
      const { start, end } = paginate.getSliceValues()
      expect(start).toBe(0)
      expect(end).toBe(2)
    })

    it('should return correct start and end for the last page', () => {
      const paginate = new Paginate({ pageList: [1, 2, 3, 4, 5], pageSize: 2 })
      paginate.currentPage = 3
      const { start, end } = paginate.getSliceValues()
      expect(start).toBe(4)
      expect(end).toBe(5)
    })

  })

  describe('shouldPaginate', () => {

    it('should return true when total items exceeds threshold', () => {
      const list = Array.from({ length: 15 }, (_, i) => i)
      const paginate = new Paginate({ pageList: list })
      paginate.threshold = 10
      expect(paginate.shouldPaginate()).toBe(true)
    })

    it('should return false when total items is at or below threshold', () => {
      const list = [1, 2, 3]
      const paginate = new Paginate({ pageList: list })
      paginate.threshold = 10
      expect(paginate.shouldPaginate()).toBe(false)
    })

    it('should return false when total items equals threshold', () => {
      const list = Array.from({ length: 10 }, (_, i) => i)
      const paginate = new Paginate({ pageList: list })
      paginate.threshold = 10
      expect(paginate.shouldPaginate()).toBe(false)
    })

  })

  describe('sortList', () => {

    it('should sort an array of objects by a key in ascending order', () => {
      const list = [
        { name: 'Charlie' },
        { name: 'Alice' },
        { name: 'Bob' },
      ]
      const paginate = new Paginate({ pageList: list, pageSize: 10 })
      paginate.sortList('name', true)
      expect(paginate.pageList[0].name).toBe('Alice')
      expect(paginate.pageList[1].name).toBe('Bob')
      expect(paginate.pageList[2].name).toBe('Charlie')
    })

    it('should sort an array of objects by a key in descending order', () => {
      const list = [
        { name: 'Alice' },
        { name: 'Charlie' },
        { name: 'Bob' },
      ]
      const paginate = new Paginate({ pageList: list, pageSize: 10 })
      paginate.sortList('name', false)
      expect(paginate.pageList[0].name).toBe('Charlie')
      expect(paginate.pageList[1].name).toBe('Bob')
      expect(paginate.pageList[2].name).toBe('Alice')
    })

    it('should sort numerically when values are numeric strings', () => {
      const list = [
        { val: '10' },
        { val: '2' },
        { val: '1' },
      ]
      const paginate = new Paginate({ pageList: list, pageSize: 10 })
      paginate.sortList('val', true)
      expect(paginate.pageList[0].val).toBe('1')
      expect(paginate.pageList[1].val).toBe('2')
      expect(paginate.pageList[2].val).toBe('10')
    })

    it('should return the instance for chaining', () => {
      const paginate = new Paginate({ pageList: [{ a: 1 }], pageSize: 10 })
      const result = paginate.sortList('a', true)
      expect(result).toBe(paginate)
    })

  })

  describe('setPageByKeyValue', () => {

    it('should set the current page containing the matching row', () => {
      const list = [
        { id: 1 }, { id: 2 }, { id: 3 },
        { id: 4 }, { id: 5 }, { id: 6 },
      ]
      const paginate = new Paginate({ pageList: list, pageSize: 2 })
      paginate.setPageByKeyValue('id', 5)
      expect(paginate.currentPage).toBe(3) // items 5,6 are on page 3
    })

    it('should not change the page if key/value is not found', () => {
      const list = [{ id: 1 }, { id: 2 }, { id: 3 }]
      const paginate = new Paginate({ pageList: list, pageSize: 1 })
      paginate.currentPage = 2
      paginate.setPageByKeyValue('id', 999)
      expect(paginate.currentPage).toBe(2) // unchanged
    })

    it('should return the instance for chaining', () => {
      const list = [{ id: 1 }, { id: 2 }]
      const paginate = new Paginate({ pageList: list, pageSize: 1 })
      const result = paginate.setPageByKeyValue('id', 1)
      expect(result).toBe(paginate)
    })

  })

})
