let title = document.getElementById("title");
let price = document.getElementById("price");
let taxes = document.getElementById("texes");
let ads = document.getElementById("ads");
let discount = document.getElementById("discount");
let total = document.getElementById("total");
let count = document.getElementById("count");
let category = document.getElementById("category");
let submit = document.getElementById("submit");
let mood = "create";
let tmp;


function getTotal() {
  if (price.value != "") {
    let result =
      (+price.value + +taxes.value + +ads.value - +discount.value)
    total.innerHTML = result;
    total.style.background = "#040";
  } else {
    total.innerHTML = "";
    total.style.background = "#a00d02";
  }
}

let dataPro;
if(localStorage.product != null){
  dataPro = JSON.parse(localStorage.product).filter(Boolean);
}else{
  dataPro = [];
} 
submit.onclick = function () {
  let newPro = {
    title: title.value,
    price: price.value,
    taxes: taxes.value,
    ads: ads.value,
    discount: discount.value,
    total: total.innerHTML,
    count: count.value,
    category: category.value,
  };
  let countValue = parseInt(newPro.count, 10) || 1;
  newPro.count = countValue;
  if(title.value != "" && 
    price.value != "" && 
    category.value != "" &&
    countValue < 100){
    if (mood === "create") {
      mergeOrAddProduct(newPro);
    } else {
      dataPro[tmp] = { ...newPro };
      mergeSimilarProducts();
      mood = "create";
      submit.innerHTML = "Create";
    }
    clearData();
  }
  localStorage.setItem("product", JSON.stringify(dataPro));
  showData();
};

function clearData() {
  title.value = "";
  price.value = "";
  taxes.value = "";
  ads.value = "";
  discount.value = "";
  total.innerHTML = "";
  count.value = "";
  category.value = "";
};

function showData() {
  getTotal();
  let table = "";
  for (let i = 0; i < dataPro.length; i++) {
    if(!dataPro[i]) continue;
    table += `
    <tr>
      <td>${i + 1}</td>
      <td>${dataPro[i].title}</td>
      <td>${renderCountBadge(dataPro[i].count)}</td>
      <td>${dataPro[i].price}</td>
      <td>${dataPro[i].taxes}</td>
      <td>${dataPro[i].ads}</td>
      <td>${dataPro[i].discount}</td>
      <td>${dataPro[i].total}</td>
      <td>${dataPro[i].category}</td>
      <td><button onclick="updateData(${i})" id="update">update</button></td>
      <td><button onclick="deleteData(${i})" id="delete">delete</button></td>
    </tr>
    `;
  }
  document.getElementById("tBody").innerHTML = table;
  let deleteAllBtn = document.getElementById("deleteAll");
  deleteAllBtn.innerHTML = dataPro.length > 0
    ? `<button onclick="deleteAll()">Delete All (${dataPro.length})</button>`
    : "";
  updateProductSummary();
  updateSearchSummary();
};
showData();
function deleteData(i){
  dataPro.splice(i,1);
  localStorage.product = JSON.stringify(dataPro);
  showData();
};

function deleteAll(){
  localStorage.removeItem("product");
  dataPro = [];
  showData();
};

function updateData(i){
  title.value = dataPro[i].title;
  price.value = dataPro[i].price;
  taxes.value = dataPro[i].taxes;
  ads.value = dataPro[i].ads;
  discount.value = dataPro[i].discount;
  getTotal();
  count.value = dataPro[i].count || 1;
  category.value = dataPro[i].category;
  submit.innerHTML = "Update";
  mood = "update";
  tmp = i;
  scroll({top:0,
  behavior:"smooth",
  });
} 

let searchMood = "title";
function getSearchMood(id){
  let search = document.getElementById("search");
  if(id === "searchTitle"){
    searchMood = "title";
  }else{
    searchMood = "category";
  }
  search.placeholder = `Search by ${searchMood.charAt(0).toUpperCase()}${searchMood.slice(1)}`;
  search.value = "";
  search.focus();
  showData();
}; 
function searchData(value){
  if(value.trim() === ""){
    showData();
    return;
  }
  value = value.toLowerCase();
  let table = "";
  let matchedRows = 0;
  let matchedQuantity = 0;
  for(let i = 0; i < dataPro.length; i++){
    let item = dataPro[i];
    if(!item) continue;
    let field = searchMood === "title" ? item.title : item.category;
    if(field && field.toLowerCase().includes(value)){
      matchedRows++;
      matchedQuantity += parseInt(item.count, 10) || 1;
      table += `
      <tr>
        <td>${i + 1}</td>
        <td>${item.title}</td>
        <td>${renderCountBadge(item.count)}</td>
        <td>${item.price}</td>
        <td>${item.taxes}</td>
        <td>${item.ads}</td>
        <td>${item.discount}</td>
        <td>${item.total}</td>
        <td>${item.category}</td>
        <td><button onclick="updateData(${i})" id="update">update</button></td>
        <td><button onclick="deleteData(${i})" id="delete">delete</button></td>
      </tr>
      `;
    }
  }
  document.getElementById("tBody").innerHTML = table;
  updateSearchSummary(matchedRows, matchedQuantity);
}

function renderCountBadge(value){
  const quantity = parseInt(value, 10) || 1;
  const badgeClass = quantity > 1 ? "count-badge" : "count-single";
  return `<span class="${badgeClass}">${quantity}</span>`;
}

function getTotalItems(list){
  return list.reduce((sum, item) => {
    if(!item) return sum;
    return sum + (parseInt(item.count, 10) || 1);
  }, 0);
}

function updateProductSummary(){
  const summary = document.getElementById("productSummary");
  if(!summary) return;
  const totalTypes = dataPro.length;
  const totalItems = getTotalItems(dataPro);
  summary.textContent = `Products: ${totalTypes} | Items: ${totalItems}`;
}

function updateSearchSummary(found = null, total = null){
  const summary = document.getElementById("searchSummary");
  if(!summary) return;
  if(found === null){
    summary.textContent = "";
    return;
  }
  summary.textContent = `Search result: ${found} product(s) | ${total} item(s)`;
}

function productsMatch(a, b){
  return a.title === b.title &&
         a.price === b.price &&
         a.taxes === b.taxes &&
         a.ads === b.ads &&
         a.discount === b.discount &&
         a.category === b.category;
}

function mergeOrAddProduct(product){
  const existingIndex = dataPro.findIndex(item => item && productsMatch(item, product));
  if(existingIndex > -1){
    const existingCount = parseInt(dataPro[existingIndex].count, 10) || 1;
    dataPro[existingIndex].count = existingCount + (parseInt(product.count, 10) || 1);
  }else{
    dataPro.push({ ...product });
  }
}

function mergeSimilarProducts(){
  const unique = [];
  for(const item of dataPro){
    if(!item) continue;
    const countValue = parseInt(item.count, 10) || 1;
    const duplicateIndex = unique.findIndex(u => productsMatch(u, item));
    if(duplicateIndex > -1){
      const existingCount = parseInt(unique[duplicateIndex].count, 10) || 1;
      unique[duplicateIndex].count = existingCount + countValue;
    }else{
      unique.push({ ...item, count: countValue });
    }
  }
  dataPro = unique;
}

// tech line animation (based on CodePen-style neon line patterns)
function initTechLines(){
  const container = document.querySelector(".tech-line-container");
  if(!container) return;
  const verticalLines = 14;
  const horizontalLines = 4;
  for(let i = 0; i < verticalLines; i++){
    const line = document.createElement("span");
    line.className = "tech-line";
    line.style.left = `${Math.random() * 100}%`;
    line.style.animationDuration = `${5 + Math.random() * 4}s`;
    line.style.animationDelay = `${Math.random() * -6}s`;
    container.appendChild(line);
  }
  for(let j = 0; j < horizontalLines; j++){
    const hLine = document.createElement("span");
    hLine.className = "tech-line horizontal";
    hLine.style.top = `${Math.random() * 100}%`;
    hLine.style.animationDuration = `${7 + Math.random() * 5}s`;
    hLine.style.animationDelay = `${Math.random() * -8}s`;
    container.appendChild(hLine);
  }
}

initTechLines();
