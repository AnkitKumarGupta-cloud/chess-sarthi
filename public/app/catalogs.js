const catalogRequests = new Map();

function loadCatalog(path) {
  if (catalogRequests.has(path)) return catalogRequests.get(path);
  const result = fetch(path).then(response => {
    if (!response.ok) throw new Error("Could not load " + path);
    return response.json();
  }).catch(error => {
    catalogRequests.delete(path);
    throw error;
  });
  catalogRequests.set(path, result);
  return result;
}
