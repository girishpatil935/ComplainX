function localDateKey(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function filterAndSortComplaints(complaints, { priority = "all", fromDate = "", toDate = "", query = "", sortBy = "product-category" } = {}) {
  const term = query.trim().toLowerCase();
  return complaints.filter((item) => {
    const created = localDateKey(item.created_at);
    const haystack = [item.id, item.product, item.category, item.summary, item.transcript, item.original_filename].join(" ").toLowerCase();
    return (priority === "all" || item.priority === priority)
      && (!fromDate || created >= fromDate) && (!toDate || created <= toDate)
      && (!term || haystack.includes(term));
  }).sort((a, b) => {
    if (sortBy === "category-product") return (a.category || "").localeCompare(b.category || "") || (a.product || "").localeCompare(b.product || "") || new Date(b.created_at) - new Date(a.created_at);
    if (sortBy === "newest") return new Date(b.created_at) - new Date(a.created_at);
    return (a.product || "").localeCompare(b.product || "") || (a.category || "").localeCompare(b.category || "") || new Date(b.created_at) - new Date(a.created_at);
  });
}
