const getProducts = (category, page) => {
  fetch(`/products/search?category=${category}&page=${page}`)
    .then(res => res.json())
    .then(data => console.log(data));
};

getProducts("abc", 1);
getProducts("abc", 2);
getProducts("xyz", 1);

