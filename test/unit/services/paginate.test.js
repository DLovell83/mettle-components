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

    it('should set currentPage to 1 when list has items', () => {
      const p = new Paginate({ pageList: [1, 2, 3] })
      expect(p.currentPage).toEqual(1)
    })

    it('should accept a custom pageList', () => {
      const list = [1, 2, 3, 4, 5]
      const p = new Paginate({ pageList: list })
      expect(p.pageList).toEqual(list)
      expect(p.totalItems).toEqual(5)
    })

    it('should accept a custom pageSize', () => {
      const p = new Paginate({ pageSize: 25 })
      expect(p.pageSize).toEqual(25)
    })

    it('should accept both pageList and pageSize', () => {
      const list = Array.from({ length: 50 }, (_, i) => i)
      const p = new Paginate({ pageList: list, pageSize: 5 })
      expect(p.totalItems).toEqual(50)
      expect(p.pageSize).toEqual(5)
    })

  })

  describe('reset', () => {

    it('should reset all values to defaults', () => {
      paginate.pageList = [1, 2, 3]
      paginate.currentPage = 2
      paginate.sortKey = 'name'
      paginate.sortOrderASC = false
      paginate.threshold = 20

      paginate.reset()

      expect(paginate.sortOrderASC).toBeTrue()
      expect(paginate.sortKey).toEqual('')
      expect(paginate.threshold).toEqual(10)
      expect(paginate.pageSize).toEqual(10)
      expect(paginate.pageList).toEqual([])
    })

    it('should have currentPage 1 after reset with items', () => {
      paginate.pageList = [1, 2, 3, 4, 5]
      paginate.reset()
      paginate.pageList = [1, 2, 3, 4, 5]
      expect(paginate.currentPage).toEqual(1)
    })

  })

  describe('currentPage', () => {

    it('should get and set the current page', () => {
      paginate.pageList = Array.from({ length: 50 }, (_, i) => i)
      paginate.currentPage = 3
      expect(paginate.currentPage).toEqual(3)
    })

    it('should clamp to 1 when set below 1', () => {
      paginate.pageList = Array.from({ length: 50 }, (_, i) => i)
      paginate.currentPage = -5
      expect(paginate.currentPage).toEqual(1)
    })

    it('should clamp to 1 when set to 0', () => {
      paginate.pageList = Array.from({ length: 50 }, (_, i) => i)
      paginate.currentPage = 0
      expect(paginate.currentPage).toEqual(1)
    })

    it('should clamp to total pages when set above max', () => {
      paginate.pageList = Array.from({ length: 50 }, (_, i) => i)
      // 50 items / 10 per page = 5 pages
      paginate.currentPage = 100
      expect(paginate.currentPage).toEqual(5)
    })

  })

  describe('pageSize', () => {

    it('should get and set the page size', () => {
      paginate.pageSize = 20
      expect(paginate.pageSize).toEqual(20)
    })

    it('should ignore zero or negative page sizes', () => {
      paginate.pageSize = 20
      paginate.pageSize = 0
      expect(paginate.pageSize).toEqual(20)

      paginate.pageSize = -5
      expect(paginate.pageSize).toEqual(20)
    })

    it('should recalculate total pages when page size changes', () => {
      paginate.pageList = Array.from({ length: 50 }, (_, i) => i)
      expect(paginate.currentPage).toEqual(1)
      paginate.pageSize = 25
      // 50 items / 25 per page = 2 pages
      paginate.currentPage = 3
      expect(paginate.currentPage).toEqual(2)
    })

  })

  describe('pageList', () => {

    it('should set and get the page list', () => {
      const list = [10, 20, 30]
      paginate.pageList = list
      expect(paginate.pageList).toEqual(list)
      expect(paginate.totalItems).toEqual(3)
    })

    it('should handle setting a non-array as pageList', () => {
      paginate.pageList = null
      expect(paginate.totalItems).toEqual(0)
    })

  })

  describe('totalItems', () => {

    it('should return 0 for an empty list', () => {
      expect(paginate.totalItems).toEqual(0)
    })

    it('should return the correct count', () => {
      paginate.pageList = [1, 2, 3, 4, 5]
      expect(paginate.totalItems).toEqual(5)
    })

  })

  describe('threshold', () => {

    it('should get and set the threshold', () => {
      paginate.threshold = 25
      expect(paginate.threshold).toEqual(25)
    })

  })

  describe('currentList', () => {

    it('should return the first page of items', () => {
      paginate.pageList = Array.from({ length: 25 }, (_, i) => i)
      paginate.pageSize = 10
      const result = paginate.currentList()
      expect(result.length).toEqual(10)
      expect(result).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9])
    })

    it('should return the correct items for page 2', () => {
      paginate.pageList = Array.from({ length: 25 }, (_, i) => i)
      paginate.pageSize = 10
      paginate.currentPage = 2
      const result = paginate.currentList()
      expect(result.length).toEqual(10)
      expect(result).toEqual([10, 11, 12, 13, 14, 15, 16, 17, 18, 19])
    })

    it('should return a partial page for the last page', () => {
      paginate.pageList = Array.from({ length: 25 }, (_, i) => i)
      paginate.pageSize = 10
      paginate.currentPage = 3
      const result = paginate.currentList()
      expect(result.length).toEqual(5)
      expect(result).toEqual([20, 21, 22, 23, 24])
    })

    it('should return an empty array for an empty list', () => {
      expect(paginate.currentList()).toEqual([])
    })

  })

  describe('forward and back', () => {

    beforeEach(() => {
      paginate.pageList = Array.from({ length: 50 }, (_, i) => i)
      paginate.pageSize = 10
    })

    it('should move to the next page', () => {
      expect(paginate.currentPage).toEqual(1)
      paginate.forward()
      expect(paginate.currentPage).toEqual(2)
    })

    it('should not go beyond the last page', () => {
      paginate.currentPage = 5
      paginate.forward()
      expect(paginate.currentPage).toEqual(5)
    })

    it('should move to the previous page', () => {
      paginate.currentPage = 3
      paginate.back()
      expect(paginate.currentPage).toEqual(2)
    })

    it('should not go below page 1', () => {
      paginate.currentPage = 1
      paginate.back()
      expect(paginate.currentPage).toEqual(1)
    })

    it('should return the paginate instance for chaining', () => {
      expect(paginate.forward()).toBe(paginate)
      expect(paginate.back()).toBe(paginate)
    })

  })

  describe('canNavigateForward', () => {

    beforeEach(() => {
      paginate.pageList = Array.from({ length: 30 }, (_, i) => i)
      paginate.pageSize = 10
    })

    it('should return true when not on the last page', () => {
      expect(paginate.canNavigateForward()).toBeTrue()
    })

    it('should return false when on the last page', () => {
      paginate.currentPage = 3
      expect(paginate.canNavigateForward()).toBeFalse()
    })

  })

  describe('canNavigateBack', () => {

    beforeEach(() => {
      paginate.pageList = Array.from({ length: 30 }, (_, i) => i)
      paginate.pageSize = 10
    })

    it('should return false when on the first page', () => {
      expect(paginate.canNavigateBack()).toBeFalse()
    })

    it('should return true when not on the first page', () => {
      paginate.currentPage = 2
      expect(paginate.canNavigateBack()).toBeTrue()
    })

  })

  describe('getSliceValues', () => {

    it('should return correct slice values for page 1', () => {
      paginate.pageList = Array.from({ length: 25 }, (_, i) => i)
      paginate.pageSize = 10
      const { start, end } = paginate.getSliceValues()
      expect(start).toEqual(0)
      expect(end).toEqual(10)
    })

    it('should return correct slice values for the last page', () => {
      paginate.pageList = Array.from({ length: 25 }, (_, i) => i)
      paginate.pageSize = 10
      paginate.currentPage = 3
      const { start, end } = paginate.getSliceValues()
      expect(start).toEqual(20)
      expect(end).toEqual(25)
    })

    it('should return correct slice values for a middle page', () => {
      paginate.pageList = Array.from({ length: 50 }, (_, i) => i)
      paginate.pageSize = 10
      paginate.currentPage = 3
      const { start, end } = paginate.getSliceValues()
      expect(start).toEqual(20)
      expect(end).toEqual(30)
    })

  })

  describe('shouldPaginate', () => {

    it('should return false when total items is less than threshold', () => {
      paginate.pageList = [1, 2, 3]
      paginate.threshold = 10
      expect(paginate.shouldPaginate()).toBeFalse()
    })

    it('should return false when total items equals threshold', () => {
      paginate.pageList = Array.from({ length: 10 }, (_, i) => i)
      paginate.threshold = 10
      expect(paginate.shouldPaginate()).toBeFalse()
    })

    it('should return true when total items exceeds threshold', () => {
      paginate.pageList = Array.from({ length: 15 }, (_, i) => i)
      paginate.threshold = 10
      expect(paginate.shouldPaginate()).toBeTrue()
    })

  })

  describe('sortList', () => {

    it('should sort a list of objects by key in ascending order', () => {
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

    it('should sort a list of objects by key in descending order', () => {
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

    it('should handle numeric sorting correctly', () => {
      paginate.pageList = [
        { value: 10 },
        { value: 2 },
        { value: 1 },
        { value: 20 },
      ]
      paginate.sortList('value', true)
      expect(paginate.pageList[0].value).toEqual(1)
      expect(paginate.pageList[1].value).toEqual(2)
      expect(paginate.pageList[2].value).toEqual(10)
      expect(paginate.pageList[3].value).toEqual(20)
    })

    it('should return the paginate instance for chaining', () => {
      paginate.pageList = [{ name: 'A' }]
      expect(paginate.sortList('name')).toBe(paginate)
    })

    it('should not sort when sort key is empty', () => {
      const list = [
        { name: 'Charlie' },
        { name: 'Alice' },
        { name: 'Bob' },
      ]
      paginate.pageList = list
      paginate.sortList('', true)
      expect(paginate.pageList[0].name).toEqual('Charlie')
      expect(paginate.pageList[1].name).toEqual('Alice')
      expect(paginate.pageList[2].name).toEqual('Bob')
    })

  })

  describe('setPageByKeyValue', () => {

    it('should set the page containing the matched item', () => {
      const list = Array.from({ length: 30 }, (_, i) => ({ id: i }))
      paginate.pageList = list
      paginate.pageSize = 10
      // Item with id 25 is at index 25, which is on page 3
      paginate.setPageByKeyValue('id', 25)
      expect(paginate.currentPage).toEqual(3)
    })

    it('should set page 1 if the item is in the first page', () => {
      const list = Array.from({ length: 30 }, (_, i) => ({ id: i }))
      paginate.pageList = list
      paginate.pageSize = 10
      paginate.setPageByKeyValue('id', 5)
      expect(paginate.currentPage).toEqual(1)
    })

    it('should not change the page if the key/value is not found', () => {
      const list = Array.from({ length: 30 }, (_, i) => ({ id: i }))
      paginate.pageList = list
      paginate.pageSize = 10
      paginate.currentPage = 2
      paginate.setPageByKeyValue('id', 999)
      expect(paginate.currentPage).toEqual(2)
    })

    it('should return the paginate instance for chaining', () => {
      paginate.pageList = [{ id: 1 }]
      expect(paginate.setPageByKeyValue('id', 1)).toBe(paginate)
    })

  })

  describe('integration scenarios', () => {

    it('should paginate through all items correctly', () => {
      const list = Array.from({ length: 23 }, (_, i) => i)
      paginate.pageList = list
      paginate.pageSize = 5

      // Page 1: [0,1,2,3,4]
      expect(paginate.currentList()).toEqual([0, 1, 2, 3, 4])
      expect(paginate.canNavigateForward()).toBeTrue()
      expect(paginate.canNavigateBack()).toBeFalse()

      // Page 2: [5,6,7,8,9]
      paginate.forward()
      expect(paginate.currentList()).toEqual([5, 6, 7, 8, 9])
      expect(paginate.canNavigateForward()).toBeTrue()
      expect(paginate.canNavigateBack()).toBeTrue()

      // Page 5 (last): [20,21,22]
      paginate.currentPage = 5
      expect(paginate.currentList()).toEqual([20, 21, 22])
      expect(paginate.canNavigateForward()).toBeFalse()
      expect(paginate.canNavigateBack()).toBeTrue()

      // Go back
      paginate.back()
      expect(paginate.currentPage).toEqual(4)
      expect(paginate.currentList()).toEqual([15, 16, 17, 18, 19])
    })

    it('should handle changing page size while paginating', () => {
      paginate.pageList = Array.from({ length: 100 }, (_, i) => i)
      paginate.pageSize = 10
      paginate.currentPage = 5

      // Now change page size to 50
      paginate.pageSize = 50
      // Page 5 would exceed total pages (100/50 = 2), so it should clamp
      expect(paginate.currentPage).toBeLessThanOrEqual(2)
      expect(paginate.currentList().length).toBeGreaterThan(0)
    })

    it('should sort and then paginate correctly', () => {
      const list = [
        { name: 'Zach', id: 1 },
        { name: 'Alice', id: 2 },
        { name: 'Mike', id: 3 },
        { name: 'Bob', id: 4 },
      ]
      paginate.pageList = list
      paginate.pageSize = 2
      paginate.sortList('name', true)

      // After ascending sort: Alice, Bob, Mike, Zach
      const page1 = paginate.currentList()
      expect(page1[0].name).toEqual('Alice')
      expect(page1[1].name).toEqual('Bob')

      paginate.forward()
      const page2 = paginate.currentList()
      expect(page2[0].name).toEqual('Mike')
      expect(page2[1].name).toEqual('Zach')
    })

  })

})
