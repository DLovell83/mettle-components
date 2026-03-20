import Paginate from '../../../src/services/paginate.js'

describe('Paginate', () => {

  describe('constructor', () => {

    it('should create a default instance with empty list and pageSize of 10', () => {
      const paginate = new Paginate()
      expect(paginate.pageSize).toEqual(10)
      expect(paginate.pageList).toEqual([])
      expect(paginate.currentPage).toEqual(0)
      expect(paginate.totalItems).toEqual(0)
      expect(paginate.threshold).toEqual(10)
    })

    it('should accept a custom pageList and pageSize', () => {
      const list = [1, 2, 3, 4, 5]
      const paginate = new Paginate({ pageList: list, pageSize: 2 })
      expect(paginate.pageSize).toEqual(2)
      expect(paginate.pageList).toEqual(list)
      expect(paginate.totalItems).toEqual(5)
    })

    it('should truncate non-integer pageSize using double bitwise NOT', () => {
      const paginate = new Paginate({ pageSize: 3.7 })
      expect(paginate.pageSize).toEqual(3)
    })

  })

  describe('reset', () => {

    it('should reset all properties to defaults', () => {
      const paginate = new Paginate({ pageList: [1, 2, 3], pageSize: 5 })
      paginate.sortOrderASC = false
      paginate.sortKey = 'name'
      paginate.threshold = 20
      paginate.currentPage = 2
      paginate.reset()
      expect(paginate.sortOrderASC).toBeTrue()
      expect(paginate.sortKey).toEqual('')
      expect(paginate.threshold).toEqual(10)
      expect(paginate.currentPage).toEqual(0)
      expect(paginate.pageSize).toEqual(10)
      expect(paginate.pageList).toEqual([])
      expect(paginate.totalItems).toEqual(0)
    })

  })

  describe('currentPage', () => {

    it('should clamp page to 1 when set below 1', () => {
      const paginate = new Paginate({ pageList: [1, 2, 3, 4, 5], pageSize: 2 })
      paginate.currentPage = -5
      expect(paginate.currentPage).toEqual(1)
    })

    it('should clamp page to total pages when set above max', () => {
      const paginate = new Paginate({ pageList: [1, 2, 3, 4, 5], pageSize: 2 })
      paginate.currentPage = 100
      expect(paginate.currentPage).toEqual(3)
    })

    it('should allow setting a valid page within range', () => {
      const paginate = new Paginate({ pageList: [1, 2, 3, 4, 5], pageSize: 2 })
      paginate.currentPage = 2
      expect(paginate.currentPage).toEqual(2)
    })

    it('should truncate non-integer page values', () => {
      const paginate = new Paginate({ pageList: [1, 2, 3, 4, 5], pageSize: 2 })
      paginate.currentPage = 2.9
      expect(paginate.currentPage).toEqual(2)
    })

  })

  describe('pageSize', () => {

    it('should update pageSize and recalculate total pages', () => {
      const paginate = new Paginate({ pageList: [1, 2, 3, 4, 5, 6], pageSize: 2 })
      expect(paginate.currentPage).toEqual(1)
      paginate.pageSize = 3
      expect(paginate.pageSize).toEqual(3)
    })

    it('should ignore pageSize of 0 or negative', () => {
      const paginate = new Paginate({ pageList: [1, 2, 3], pageSize: 5 })
      paginate.pageSize = 0
      expect(paginate.pageSize).toEqual(5)
      paginate.pageSize = -3
      expect(paginate.pageSize).toEqual(5)
    })

    it('should clamp currentPage when pageSize increases beyond total items', () => {
      const paginate = new Paginate({ pageList: [1, 2, 3, 4], pageSize: 2 })
      paginate.currentPage = 2
      paginate.pageSize = 10
      expect(paginate.currentPage).toEqual(1)
    })

  })

  describe('pageList', () => {

    it('should set totalItems based on list length', () => {
      const paginate = new Paginate()
      paginate.pageList = [10, 20, 30]
      expect(paginate.totalItems).toEqual(3)
    })

    it('should handle non-array values for totalItems', () => {
      const paginate = new Paginate()
      paginate.pageList = null
      expect(paginate.totalItems).toEqual(0)
    })

  })

  describe('threshold', () => {

    it('should set and get threshold', () => {
      const paginate = new Paginate()
      paginate.threshold = 25
      expect(paginate.threshold).toEqual(25)
    })

    it('should truncate non-integer threshold values', () => {
      const paginate = new Paginate()
      paginate.threshold = 15.9
      expect(paginate.threshold).toEqual(15)
    })

  })

  describe('currentList', () => {

    it('should return items for the current page', () => {
      const paginate = new Paginate({ pageList: [1, 2, 3, 4, 5], pageSize: 2 })
      expect(paginate.currentList()).toEqual([1, 2])
    })

    it('should return the second page items', () => {
      const paginate = new Paginate({ pageList: [1, 2, 3, 4, 5], pageSize: 2 })
      paginate.currentPage = 2
      expect(paginate.currentList()).toEqual([3, 4])
    })

    it('should return remaining items on the last page', () => {
      const paginate = new Paginate({ pageList: [1, 2, 3, 4, 5], pageSize: 2 })
      paginate.currentPage = 3
      expect(paginate.currentList()).toEqual([5])
    })

    it('should return empty array when pageList is empty', () => {
      const paginate = new Paginate()
      expect(paginate.currentList()).toEqual([])
    })

  })

  describe('sortList', () => {

    it('should sort an array of objects by key in ascending order', () => {
      const list = [{ name: 'Charlie' }, { name: 'Alice' }, { name: 'Bob' }]
      const paginate = new Paginate({ pageList: list, pageSize: 10 })
      paginate.sortList('name', true)
      expect(paginate.pageList[0].name).toEqual('Alice')
      expect(paginate.pageList[1].name).toEqual('Bob')
      expect(paginate.pageList[2].name).toEqual('Charlie')
    })

    it('should sort an array of objects by key in descending order', () => {
      const list = [{ name: 'Alice' }, { name: 'Charlie' }, { name: 'Bob' }]
      const paginate = new Paginate({ pageList: list, pageSize: 10 })
      paginate.sortList('name', false)
      expect(paginate.pageList[0].name).toEqual('Charlie')
      expect(paginate.pageList[1].name).toEqual('Bob')
      expect(paginate.pageList[2].name).toEqual('Alice')
    })

    it('should sort numeric values correctly using Intl.Collator', () => {
      const list = [{ val: '10' }, { val: '2' }, { val: '1' }]
      const paginate = new Paginate({ pageList: list, pageSize: 10 })
      paginate.sortList('val', true)
      expect(paginate.pageList[0].val).toEqual('1')
      expect(paginate.pageList[1].val).toEqual('2')
      expect(paginate.pageList[2].val).toEqual('10')
    })

    it('should return itself for chaining', () => {
      const paginate = new Paginate({ pageList: [{ a: 1 }], pageSize: 10 })
      const result = paginate.sortList('a')
      expect(result).toBe(paginate)
    })

    it('should not sort when sortKey is empty', () => {
      const list = [3, 1, 2]
      const paginate = new Paginate({ pageList: list, pageSize: 10 })
      paginate.sortKey = ''
      paginate._sortList()
      expect(paginate.pageList).toEqual([3, 1, 2])
    })

    it('should handle nested object structures recursively', () => {
      const nested = {
        group1: [{ name: 'Charlie' }, { name: 'Alice' }],
        group2: [{ name: 'Zara' }, { name: 'Bob' }],
      }
      const paginate = new Paginate()
      paginate.sortKey = 'name'
      paginate.sortOrderASC = true
      paginate._pageList = nested
      paginate._sortList()
      expect(paginate._pageList.group1[0].name).toEqual('Alice')
      expect(paginate._pageList.group1[1].name).toEqual('Charlie')
      expect(paginate._pageList.group2[0].name).toEqual('Bob')
      expect(paginate._pageList.group2[1].name).toEqual('Zara')
    })

  })

  describe('setPageByKeyValue', () => {

    it('should set the current page containing the matched row', () => {
      const list = [
        { id: 1 }, { id: 2 }, { id: 3 },
        { id: 4 }, { id: 5 }, { id: 6 },
      ]
      const paginate = new Paginate({ pageList: list, pageSize: 2 })
      paginate.setPageByKeyValue('id', 5)
      expect(paginate.currentPage).toEqual(3)
    })

    it('should not change page when key/value is not found', () => {
      const list = [{ id: 1 }, { id: 2 }]
      const paginate = new Paginate({ pageList: list, pageSize: 2 })
      paginate.currentPage = 1
      paginate.setPageByKeyValue('id', 99)
      expect(paginate.currentPage).toEqual(1)
    })

    it('should return itself for chaining', () => {
      const paginate = new Paginate({ pageList: [{ id: 1 }], pageSize: 10 })
      const result = paginate.setPageByKeyValue('id', 1)
      expect(result).toBe(paginate)
    })

  })

  describe('forward and back', () => {

    it('should advance to the next page', () => {
      const paginate = new Paginate({ pageList: [1, 2, 3, 4], pageSize: 2 })
      paginate.forward()
      expect(paginate.currentPage).toEqual(2)
    })

    it('should not go past the last page', () => {
      const paginate = new Paginate({ pageList: [1, 2, 3, 4], pageSize: 2 })
      paginate.forward()
      paginate.forward()
      paginate.forward()
      expect(paginate.currentPage).toEqual(2)
    })

    it('should go back to the previous page', () => {
      const paginate = new Paginate({ pageList: [1, 2, 3, 4], pageSize: 2 })
      paginate.forward()
      paginate.back()
      expect(paginate.currentPage).toEqual(1)
    })

    it('should not go before the first page', () => {
      const paginate = new Paginate({ pageList: [1, 2, 3, 4], pageSize: 2 })
      paginate.back()
      expect(paginate.currentPage).toEqual(1)
    })

    it('should return itself for chaining', () => {
      const paginate = new Paginate({ pageList: [1, 2, 3, 4], pageSize: 2 })
      expect(paginate.forward()).toBe(paginate)
      expect(paginate.back()).toBe(paginate)
    })

  })

  describe('canNavigateForward and canNavigateBack', () => {

    it('should return true for canNavigateForward when not on last page', () => {
      const paginate = new Paginate({ pageList: [1, 2, 3, 4], pageSize: 2 })
      expect(paginate.canNavigateForward()).toBeTrue()
    })

    it('should return false for canNavigateForward when on last page', () => {
      const paginate = new Paginate({ pageList: [1, 2, 3, 4], pageSize: 2 })
      paginate.currentPage = 2
      expect(paginate.canNavigateForward()).toBeFalse()
    })

    it('should return false for canNavigateBack when on first page', () => {
      const paginate = new Paginate({ pageList: [1, 2, 3, 4], pageSize: 2 })
      expect(paginate.canNavigateBack()).toBeFalse()
    })

    it('should return true for canNavigateBack when not on first page', () => {
      const paginate = new Paginate({ pageList: [1, 2, 3, 4], pageSize: 2 })
      paginate.currentPage = 2
      expect(paginate.canNavigateBack()).toBeTrue()
    })

  })

  describe('getSliceValues', () => {

    it('should return correct start and end for the first page', () => {
      const paginate = new Paginate({ pageList: [1, 2, 3, 4, 5], pageSize: 2 })
      expect(paginate.getSliceValues()).toEqual({ start: 0, end: 2 })
    })

    it('should return correct start and end for a middle page', () => {
      const paginate = new Paginate({ pageList: [1, 2, 3, 4, 5], pageSize: 2 })
      paginate.currentPage = 2
      expect(paginate.getSliceValues()).toEqual({ start: 2, end: 4 })
    })

    it('should clamp end to totalItems on the last page', () => {
      const paginate = new Paginate({ pageList: [1, 2, 3, 4, 5], pageSize: 2 })
      paginate.currentPage = 3
      expect(paginate.getSliceValues()).toEqual({ start: 4, end: 5 })
    })

  })

  describe('shouldPaginate', () => {

    it('should return true when totalItems exceeds threshold', () => {
      const list = Array.from({ length: 15 }, (_, i) => i)
      const paginate = new Paginate({ pageList: list, pageSize: 5 })
      paginate.threshold = 10
      expect(paginate.shouldPaginate()).toBeTrue()
    })

    it('should return false when totalItems is equal to threshold', () => {
      const list = Array.from({ length: 10 }, (_, i) => i)
      const paginate = new Paginate({ pageList: list, pageSize: 5 })
      paginate.threshold = 10
      expect(paginate.shouldPaginate()).toBeFalse()
    })

    it('should return false when totalItems is below threshold', () => {
      const list = [1, 2, 3]
      const paginate = new Paginate({ pageList: list, pageSize: 5 })
      paginate.threshold = 10
      expect(paginate.shouldPaginate()).toBeFalse()
    })

  })

})
