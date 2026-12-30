// Returns page numbers with null marking a gap.
export function paginationItems(page: number, count: number): (number | null)[] {
	if (count <= 5) return Array.from({length: count}, (_, index) => index + 1)
	if (page <= 3) return [1, 2, 3, 4, null, count]
	if (page >= count - 2) return [1, null, count - 3, count - 2, count - 1, count]
	return [1, null, page - 1, page, page + 1, null, count]
}
