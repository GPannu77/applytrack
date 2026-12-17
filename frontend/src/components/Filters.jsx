import { useId } from 'react'
import { SEARCH_MAX_LENGTH, SORT_OPTIONS, STATUSES } from '../constants.js'

function Filters({
  searchText,
  onSearchTextChange,
  statusFilter,
  onStatusFilterChange,
  sort,
  onSortChange,
  canClear,
  onClear,
}) {
  const idPrefix = useId()

  return (
    <div className="filters-toolbar" role="search">
      <div className="filter-control filter-search">
        <label htmlFor={`${idPrefix}-search`}>Search</label>
        <input
          id={`${idPrefix}-search`}
          type="search"
          autoComplete="off"
          maxLength={SEARCH_MAX_LENGTH}
          placeholder="Company or job title"
          value={searchText}
          onChange={(event) => onSearchTextChange(event.target.value)}
        />
      </div>
      <div className="filter-control filter-status">
        <label htmlFor={`${idPrefix}-status`}>Status</label>
        <select id={`${idPrefix}-status`} value={statusFilter}
          onChange={(event) => onStatusFilterChange(event.target.value)}>
          <option value="">All statuses</option>
          {STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
        </select>
      </div>
      <div className="filter-control filter-sort">
        <label htmlFor={`${idPrefix}-sort`}>Sort</label>
        <select id={`${idPrefix}-sort`} value={sort}
          onChange={(event) => onSortChange(event.target.value)}>
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
      </div>
      {canClear && (
        <button className="btn btn-secondary btn-small clear-filters" type="button" onClick={onClear}>
          Clear filters
        </button>
      )}
    </div>
  )
}

export default Filters
