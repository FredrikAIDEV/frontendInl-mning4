//ROUTES

const routes = {
    "#/": renderHome,
    "#/login": renderLogin,
    "#/bilar": renderCarMenu,
    "#/bokningar": renderBookingMenu,
    "#/kunder": renderCustomerMenu
};

//LOGIN-LOGOUT
function isLoggedIn() {
return localStorage.getItem("auth") !== null;
}

async function login(event) {
event.preventDefault();

const username = document.getElementById("username").value;
const password = document.getElementById("password").value;

const auth = btoa(username + ":" + password);

try{
const response = await fetch("http://localhost:8080/api/v1/auth/login",
{   method: "POST",
    headers: { "Content-Type":"application/json"
    },
    body: JSON.stringify({
    username: username,
    password: password})
    });
    if(response.ok) {
    const data = await response.json();

    localStorage.setItem("auth", auth);
    localStorage.setItem("userId", data.userId);
    localStorage.setItem("username", username);
    localStorage.setItem("isAdmin", data.isAdmin);

    window.location.hash = "#/";
    }else{
    document.getElementById("loginMessage").innerHTML= "<p>FEL! Testa användare + lösenord igen";}
}catch(error){
    console.error(error)
    document.getElementById("loginMessage").innerHTML= "<p>FEL!</p>";}
    }

function renderLoggedInUsername(){
const username = localStorage.getItem("username");
const header = document.getElementById("header");

if(!header){
return;
}
if(username){
header.innerHTML= `<p>Inloggad som <b>${username}</b></p>
                    <button class="btn4" onclick="logout()">Logga ut</button>`;
    }else{
    header.innerHTML= `<p><b>Ej inloggad</b></p>`;

    }

}

function logout(){
localStorage.clear();
document.getElementById("header").innerHTML = "<p><b>Ej inloggad</b></p>";
window.location.hash = "#/login";
}

function authHeader() {
const auth = localStorage.getItem("auth");
if(!auth){ return{};
}
return{"Authorization": "Basic " + auth,
       };
}

function isAdmin(){
return localStorage.getItem("isAdmin") === "true";
}

//ROUTER

function render() {

renderLoggedInUsername();

const currentRoute = window.location.hash || "#/login";

if(!isLoggedIn() && currentRoute !== "#/login") {
window.location.hash = "#/login";
return;
}

const route = routes[currentRoute];

if(route){
route();}
else{
    document.getElementById("app").innerHTML = "<h2>Sidan finns inte</h2>";
    }

}

window.addEventListener("hashchange", render);
render();

//PAGES
function renderHome() {
const app = document.getElementById("app");
app.innerHTML = `<h1>Hem</h1>
                <p>Välkommen till Wigellkoncernens biluthyrning!<p>
                <p>Här hittar du ett stort utbud av exklusiva  och unika bilar!<p>
                <button class="btn4" onclick="logout()">Logga ut</button>`;

}

function renderLogin(){
const app = document.getElementById("app");

app.innerHTML = `<h1>Logga in</h1>
                 <form id="loginForm">
                    <input id="username" type="text" placeholder="Användarnamn">
                    <input id="password" type="password" placeholder="Lösenord">
                    <input id="loginButton" type="submit" value="Logga in">
                    </form>
                    <div id="loginMessage"></div>`;
document.getElementById("loginForm").addEventListener("submit", login);
}

function renderCarMenu(){
const app = document.getElementById("app");

app.innerHTML = `<h1>Bilar</h1>
                <div class="carMenu">
                <button class="btn2" id="allCars">Se alla bilar</button>
                <button class="btn2" id="carWithId">Se bil med ID</button>
                <button class="btn2" id="addCar">Lägg till bil</button>
                <button class="btn2" id="deleteCar">Ta bort bil</button>
                </div>
                <div id="carOption"></div>`;

document.getElementById("allCars").addEventListener("click", renderAllCars);
document.getElementById("carWithId").addEventListener("click", renderGetCarWithId);
document.getElementById("addCar").addEventListener("click", renderAddCar);
document.getElementById("deleteCar").addEventListener("click", renderDeleteCar);

}

function renderBookingMenu() {

const app = document.getElementById("app");
app.innerHTML = `<h1>Bokningar</h1>
                <div class="bookingMenu">
                <button class="btn2" id="allBookings">Se alla bokningar</button>
                <button class="btn2" id="bookingWithCustomerId">Bokningar för kundId</button>
                <button class="btn2" id="loginBookings">Dina bokningar</button>
                <button class="btn2" id="allActiveBookings">Alla aktiva bokningar</button>
                <button class="btn2" id="bookingWithId">Bokning med bokningsId</button>
                <button class="btn2" id="createBooking">Skapa bokning</button>
                </div>
                <div id="bookingOption"></div>`;

document.getElementById("allBookings").addEventListener("click", renderAllBookings);
document.getElementById("bookingWithCustomerId").addEventListener("click", renderBookingsWithCustomerId);
document.getElementById("loginBookings").addEventListener("click", renderLoginBookings);
document.getElementById("allActiveBookings").addEventListener("click", renderAllActiveBookings);
document.getElementById("bookingWithId").addEventListener("click", renderBookingWithId);
document.getElementById("createBooking").addEventListener("click",() => renderCreateBooking());

const carId = localStorage.getItem("selectedCarId");

if(carId) {
renderCreateBooking(carId);
localStorage.removeItem("selectedCarId");
}

}
function renderCustomerMenu() {
const app = document.getElementById("app");
app.innerHTML = `<div class="customerMenu">
                <h1>Användare</h1>
                <button class="btn2" id="allCustomers">Alla användare</button>
                <button class="btn2" id="customerWithId">Hämta användare med Id</button>
                <button class="btn2" id="createCustomer">Skapa användare</button>
                </div>
                <div id="customerOption"></div>`;

document.getElementById("allCustomers").addEventListener("click", renderAllCustomers);
document.getElementById("customerWithId").addEventListener("click", renderCustomerWithId);
document.getElementById("createCustomer").addEventListener("click", renderCreateCustomer);

}

//SORTERING

function sortDate(bookings, order){
return bookings.sort((a,b) => {
    if (order ==="asc"){
        return new Date(a.fromDate) - new Date(b.fromDate);
        }else {
        return new Date(b.fromDate) - new Date(a.fromDate);
        }
    }
);

}

function sortId(customers, order){
return customers.sort((a,b) => {
    if (order ==="asc"){
       return a.id - b.id;
        }else {
        return b.id - a.id;
        }
    }
);

}

function sortText(cars, text, order){
return cars.sort((a,b) =>{
const textA = String(a[text] ?? "");
const textB = String(b[text] ?? "");
if(order === "asc"){
    return textA.localeCompare(textB);

  }else {
   return textB.localeCompare(textA); }

});
}

//CAR FUNKTIONER

//Hämta alla bilar
async function renderAllCars(text ="name", order = "asc") {
const app = document.getElementById("carOption");
try{
    const response = await fetch("http://localhost:8080/api/v1/cars", {
    headers: authHeader()});
    const cars = await response.json();
    const sortedCars = sortText(cars, text, order);

    let html = `<h2>Alla Bilar</h2>
                <button class="btn1" onclick="renderAllCars('name','asc')">Sortera namn A-Ö</button>
                <button class="btn1" onclick="renderAllCars('name','desc')">Sortera namn ö-A</button>
                <button class="btn1" onclick="renderAllCars('type','asc')">Sortera typ A-Ö</button>
                <button class="btn1" onclick="renderAllCars('type','desc')">Sortera typ ö-A</button>
                <div class="carList">
                <table class="table2">
                <tr>
                <th>Id</th>
                <th>Namn</th>
                <th>Modell</th>
                <th>Typ</th>
                <th>Pris</th>
                <th>Funktion 1</th>
                <th>Funktion 2</th>
                <th>Funktion 3</th>
                <th>Status</th>
                <th>Boka</th>
                </tr>
                `;

    sortedCars.forEach(car => {
    html += `
    <tr>
    <td>${car.id}</td>
    <td>${car.name}</td>
    <td>${car.model}</td>
    <td>${car.type}</td>
    <td>${car.price}</td>
    <td>${car.feature1}</td>
    <td>${car.feature2}</td>
    <td>${car.feature3}</td>
    <td>${car.booked ? "Bokad" : "Ledig"}</td>
    <td><button class="btn3" onclick="localStorage.setItem('selectedCarId', ${car.id}); window.location.hash='#/bokningar';">Boka</button></td>
    </tr>
    `});

    html += `</table>
            </div>`;

    app.innerHTML = html;
} catch(error){
    console.error(error);
    app.innerHTML = "<h2>HITTAR INGA BILAR</h2>";
    }

}

//Hämta bil med id

function renderGetCarWithId() {
const option = document.getElementById("carOption");

option.innerHTML = `<h2>Aktuell bil</h2>
                    <form id="carForm">
                    <input id="carId" type="text" placeholder="Ange Id">
                    <input id="getCarWithId" type="submit" placeholder="Hämta">
                    </form>
                    <div id="selectedCar">
                    </div>`;

                    document.getElementById("carForm").addEventListener("submit", renderSelectedCar);
}

async function renderSelectedCar(event) {
    event.preventDefault();

    const id = document.getElementById("carId").value;
    try{
    const response = await fetch(`http://localhost:8080/api/v1/cars/${id}`, {
        headers: authHeader()});

        const car = await response.json();

        document.getElementById("selectedCar").innerHTML= `
        <table class="table2">
        <tr>
        <th>Namn</th>
        <th>Modell</th>
        <th>Typ</th>
        <th>Pris</th>
        <th>Funktion 1</th>
        <th>Funktion 2</th>
        <th>Funktion 3</th>
        <th>Status</th>
        <th>Uppdatera</th>
        </tr>
        <tr>
            <td>${car.name}</td>
            <td>${car.model}</td>
            <td>${car.type}</td>
            <td>${car.price}</td>
            <td>${car.feature1}</td>
            <td>${car.feature2}</td>
            <td>${car.feature3}</td>
            <td>${car.booked ? "Bokad" : "Ledig"}</td>
            <td><button class="btn3" onclick="renderUpdateCar(${car.id})">Uppdatera</button></td>
            </tr>
            <table class="table2">`;

    }catch(error){
    console.error(error);
    document.getElementById("selectedCar").innerHTML="<p>Bilen hittades inte!</p>";
    }
    }

// Radera bil

function renderDeleteCar() {

const option = document.getElementById("carOption");
if(!isAdmin()) {
option.innerHTML = "<div class='messageError'> Du har inte behörighet att se den här sidan!</div>";
return;
}

option.innerHTML = `<h2>Ta bort bil</h2>
                    <form id="deleteCarForm">
                    <input id="carId" type="text" placeholder="Ange Id">
                    <input id="deleteCarButton" type="submit" placeholder="Ta bort">
                    </form>
                    <div id="deletedCar">
                    </div>`;

                    document.getElementById("deleteCarForm").addEventListener("submit", deleteCar);


 }
async function deleteCar(event){
    event.preventDefault();
    const id = document.getElementById("carId").value;

    try{
        const response = await fetch(`http://localhost:8080/api/v1/cars/${id}`, {
        method: "DELETE",
        headers: authHeader()
            });
        if(response.ok) {
            document.getElementById("deletedCar").innerHTML = "<p>Bilen är raderad!</p>";

            }else {
            document.getElementById("deletedCar").innerHTML = "<p>Bilen hittades inte!</p>";
            }
        }catch(error){

        console.error(error);
        document.getElementById("deletedCar").innerHTML = "<p>FEL!</p>";
        }
}

//Lägg till bil


function renderAddCar() {
const option = document.getElementById("carOption");
if(!isAdmin()) {
option.innerHTML = "<div class='messageError'> Du har inte behörighet att se den här sidan!</div>";
return;
}

option.innerHTML = `<h2>Lägg till bil</h2>
                    <form id="addCarForm">
                    <input id="newName" type="text" placeholder="Namn">
                    <input id="newModel" type="text" placeholder="Modell">
                    <input id="newType" type="text" placeholder="Typ">
                    <input id="newPrice" type="text" placeholder="Pris">
                    <input id="newFeature1" type="text" placeholder="Funktion 1">
                    <input id="newFeature2" type="text" placeholder="Funktion 2">
                    <input id="newFeature3" type="text" placeholder="Funktion 3">
                    <input id="addcarButton" type="submit" placeholder="Skapa">
                    </form>
                    <div id="carCreated"></div>`;

           document.getElementById("addCarForm").addEventListener("submit", addCar);
}

async function addCar(event){
    event.preventDefault();
    const name = document.getElementById("newName").value;
    const model = document.getElementById("newModel").value;
    const type = document.getElementById("newType").value;
    const price = document.getElementById("newPrice").value;
    const feature1 = document.getElementById("newFeature1").value;
    const feature2 = document.getElementById("newFeature2").value;
    const feature3 = document.getElementById("newFeature3").value;

    const formData = new FormData();

    formData.append("name", name);
    formData.append("model", model);
    formData.append("type", type);
    formData.append("price", price);
    formData.append("feature1", feature1);
    formData.append("feature2", feature2);
    formData.append("feature3", feature3);
    formData.append("booked", false);

    try {
        const response = await fetch("http://localhost:8080/api/v1/cars", {
        method: "POST",
        headers: authHeader(),
        body: formData
        });
    if(response.ok) {
    document.getElementById("carCreated").innerHTML="<p>Bil skapad!</p>";
        }else {
        document.getElementById("carCreated").innerHTML="<p>FEL! Bil ej skapad!</p>";

        }
    }catch(error) {
             console.error(error);
             document.getElementById("carCreated").innerHTML = "<p>FEL!</p>";
             }
}

// --UPPDATERA BIL

async function renderUpdateCar(id){
const option = document.getElementById("carOption");

if(!isAdmin()) {
option.innerHTML = "<div class='messageError'> Du har inte behörighet att se den här sidan!</div>";
return;
}
try{
const response = await fetch(`http://localhost:8080/api/v1/cars/${id}`,{
headers: authHeader()
});
const car = await response.json();

option.innerHTML = `<h2>Uppdatera biluppgifter</h2>
                    <form id="updateCarForm">

                    <label for="updatedName" class="label">Namn</label>
                    <input id="updatedName" type="text" value="${car.name}">
                    <label for="updatedModel" class="label">Modell</label>
                    <input id="updatedModel" type="text" value="${car.model}">
                    <label for="updatedType" class="label">Typ</label>
                    <input id="updatedType" type="text" value="${car.type}">
                    <label for="updatedPrice" class="label">Pris</label>
                    <input id="updatedPrice" type="text" value="${car.price}">
                    <label for="updatedFeature1" class="label">Fuktion 1</label>
                    <input id="updatedFeature1" type="text" value="${car.feature1}">
                    <label for="updatedFeature2" class="label">Fuktion 2</label>
                    <input id="updatedFeature2" type="text" value="${car.feature2}">
                    <label for="updatedFeature3" class="label">Fuktion 3</label>
                    <input id="updatedFeature3" type="text" value="${car.feature3}">
                    <input id="updatedCarButton" type="submit" value="Uppdatera">
                    </form>
                    <div id="carUpdated"></div>`;

                    document.getElementById("updateCarForm").addEventListener("submit", (event)=> updateCar(event,id));


}catch(error){
console.error(error);
option.innerHTML="<p>FEL!</p>";}
}

async function updateCar(event,id){
event.preventDefault();

const car = {
name: document.getElementById("updatedName").value,
model: document.getElementById("updatedModel").value,
type: document.getElementById("updatedType").value,
price: document.getElementById("updatedPrice").value,
feature1: document.getElementById("updatedFeature1").value,
feature2: document.getElementById("updatedFeature2").value,
feature3: document.getElementById("updatedFeature3").value,
};
try{
const response = await fetch(`http://localhost:8080/api/v1/cars/${id}`,{
    method: "PUT",
    headers:{
    "Content-Type": "application/json",
    ...authHeader()},
    body: JSON.stringify(car)
});
if(response.ok){
    document.getElementById("carUpdated").innerHTML="Uppdaterat!";
}else{
    document.getElementById("carUpdated").innerHTML="Kunde ej uppdatera!";
    }
}
catch(error){
    console.error(error);
    document.getElementById("carUpdated").innerHTML="FEL!";
    }
}


//BOOKING FUNKTIONER

//-- Hämta alla bokningar
async function renderAllBookings(order = "asc") {

const app = document.getElementById("bookingOption");
if(!isAdmin()) {
app.innerHTML = "<div class='messageError'> Du har inte behörighet att se den här sidan!</div>";
return;
}

try{
    const response = await fetch("http://localhost:8080/api/v1/bookings", {
    headers: authHeader()
    });

    const bookings = await response.json();
    const sortedBookings = sortDate(bookings, order);

    let html= `<h2>Alla bokningar</h2>
               <button class="btn1" onclick="renderAllBookings('asc')">Äldsta bokning</button>
               <button class="btn1" onclick="renderAllBookings('desc')">Nyast bokning</button>
               <div class="bookingList">
               <table class="table2">
               <tr>
                    <th>Fr.o.m.</th>
                    <th>T.o.m.</th>
                    <th>Användarens Id</th>
                    <th>Bilens Id</th>
                    <th>Bokningens id</th>
                    <th>Aktiv bokning</th>
                    <th>Radera</th>
               </tr>`;

               sortedBookings.forEach(booking => {
               html += `

                    <tr>
                        <td>${booking.fromDate}</td>
                        <td>${booking.toDate}</td>
                        <td>${booking.userId}</td>
                        <td>${booking.carId}</td>
                        <td>${booking.id}</td>
                        <td>${booking.active ? "Aktiv" : "Ej aktiv"}</td>
                        <td><button class="btn2" onclick="deleteBooking(${booking.id})">Radera</button></td>
                    </tr>


              `;
               });

    html += `</table>
             </div>`

    app.innerHTML = html;
}catch(error) {
console.error(error)
app.innerHTML = "<h2>HITTAR INGA BOKNINGAR</h2>";
    }

}

//Hämta alla aktiva bokningar

async function renderAllActiveBookings(order = "asc") {
const app = document.getElementById("bookingOption");
if(!isAdmin()) {
app.innerHTML = "<div class='messageError'> Du har inte behörighet att se den här sidan!</div>";
return;
}

try{
const response = await fetch("http://localhost:8080/api/v1/bookings/active",{
headers: authHeader()
});
const bookings = await response.json();
const sortedBookings = sortDate(bookings, order);
    let html= `<h2>Alla aktiva bokningar</h2>
               <button class="btn1" onclick="renderAllActiveBookings('asc')">Äldsta bokning</button>
               <button class="btn1" onclick="renderAllActiveBookings('desc')">Nyast bokning</button>
                <table class="table2">
                <tr>
                <th>Fr.o.m.</th>
                <th>T.o.m.</th>
                <th>Användarens id</th>
                <th>Bilens id</th>
                <th>Bokningens id</th>
                <th>Uppdatera</th>
                <th>Returnera</th>
                </tr>`;

    sortedBookings.forEach(booking => {
    html += `
    <div class="bookingItem">
    <tr>
            <td>${booking.fromDate}</td>
            <td>${booking.toDate}</td>
            <td>${booking.userId}</td>
            <td>${booking.carId}</td>
            <td>${booking.id}</td>
            <td><button class="btn2" onclick="renderUpdateBooking(${booking.id})">Uppdatera</button></td>
            <td><button class="btn2" onclick="returnBooking(${booking.id})">Returnera</button></td>

    </tr>
    `
    });

html += `</table>
<div id="returnMessage" class="messageSuccess">Bil återlämnad!</div>
</div>`

app.innerHTML = html;
}catch(error){
console.error(error)
app.innerHTML ="<h2>INGA AKTIVA BOKNINGAR</h2>";}

}

//-- Hämta en bokning med bokningsid
function renderBookingWithId(){
const option = document.getElementById("bookingOption");
if(!isAdmin()) {
option.innerHTML = "<div class='messageError'> Du har inte behörighet att se den här sidan!</div>";
return;
}

option.innerHTML= `<h2>Aktuell bokning</h2>
                    <form id="bookingIdForm">
                    <input id="bookingId" type="text" placeholder="Ange id">
                    <input id="getBookingWithId" type = submit>
                    </form>
                    <div id="selectedBooking">
                    </div>`;

                    document.getElementById("bookingIdForm").addEventListener("submit", renderSelectedBooking);
}

async function renderSelectedBooking(event){

event.preventDefault();

const id = document.getElementById("bookingId").value;
try{
const response = await fetch(`http://localhost:8080/api/v1/bookings/${id}`,{
headers: authHeader()});

const booking = await response.json();

document.getElementById("selectedBooking").innerHTML = `
                              <table class="table2">
                              <tr>
                              <th>Fr.o.m.</th>
                              <th>T.o.m.</th>
                              <th>Användarens Id</th>
                              <th>Bilens Id</th>
                              <th>Status</th>
                              </tr>

                              <tr>
                               <td>${booking.fromDate}</td>
                               <td>${booking.toDate}</td>
                               <td>${booking.userId}</td>
                               <td>${booking.carId}</td>
                               <td>${booking.active ? "Aktiv" : "Ej aktiv"}</td>
                              </tr>
                              </table>`;

}catch(error){
console.error(error);
document.getElementById("selectedBooking").innerHTML = "<p>FEL!</p>";
}
}
//-- skapa ny bokning - meny
function renderCreateBooking(carId = ""){
const option = document.getElementById("bookingOption");

option.innerHTML = `<h2>Boka</h2>
                    <form id="bookingForm">
                    <input id="newFromDate" type="date" placeholder="Fr.o.m.">
                    <input id="newToDate" type="date" placeholder="T.o.m.">
                    <input id="newCarId" type="text" value="${carId}" placeholder="Bilens Id">
                    <input type="submit" placeholder="Boka">
                    </form>
                    <div id="bookingCreated"></div>`;

          document.getElementById("bookingForm").addEventListener("submit", createBooking)

    }
//skapa bokning
async function createBooking(event){
event.preventDefault();

const fromDate = document.getElementById("newFromDate").value;
const toDate = document.getElementById("newToDate").value;
const carId = document.getElementById("newCarId").value;

const booking = {
fromDate: fromDate,
toDate : toDate,
carId : carId,
active: true};

    try {
    const response = await fetch("http://localhost:8080/api/v1/bookings",{

    method: "POST",
    headers: {
    "Content-Type": "application/json",
    ...authHeader()
    }, body: JSON.stringify(booking)
    });
    if(response.ok) {
        document.getElementById("bookingCreated").innerHTML =
        "<p>Bokning skapad</p>";
    }else {
    document.getElementById("bookingCreated").innerHTML =

                  "<p>FEL! Bokning kunde inte skapas!</p>";

}}catch(error){
    console.error(error);
    document.getElementById("bookingCreated").innerHTML =
    "<p>FEL!</p>";
}
}

//radera bokning
async function deleteBooking(id){
const option = document.getElementById("bookingOption");
try{
    const response = await fetch(`http://localhost:8080/api/v1/bookings/${id}`, {
            method: "DELETE",
            headers: authHeader()
            });
            if(response.ok) {
            alert("bokning raderad!")
            renderAllBookings();
            }else{
            option.innerHTML= "<p>Fel! bokningen kunde inte tas bort!</p>";
            }
}catch(error){
console.error(error)
option.innerHTML= "<p>FEL!</p>";
}
        }

//Returnera bokning
async function returnBooking(id){

try{
    const response = await fetch(`http://localhost:8080/api/v1/bookings/return/${id}`,
    {
    method: "PUT",
    headers: authHeader()
    });

    if(response.ok) {
    const message = document.getElementById("returnMessage");
    message.style.display = "block";
    renderAllActiveBookings();

}else{
    document.getElementById("bookingOption").innerHTML= "<p>Fel! bokningen kunde inte tas bort!</p>";
    }}catch(error){
    console.error(error)
    document.getElementById("bookingOption").innerHTML= "<p>FEL!</p>";}
    }

//Uppdatera bokning - meny
async function renderUpdateBooking(id){
const option = document.getElementById("bookingOption");
try {
        const response = await fetch(`http://localhost:8080/api/v1/bookings/${id}`,{
        headers: authHeader()
        });
        const booking = await response.json();
        option.innerHTML = `

        <h2>Uppdatera bokning</h2>
        <form id="updateBookingForm">
        <table class="table2">
        <tr>
            <th>Fr.o.m.</th>
            <th>T.o.m.</th>
            <th>Bilens Id</th>
        </tr>
        <tr>
            <td><input id="updateFromDate", type="date", value="${booking.fromDate}"></td>
            <td><input id="updateToDate", type="date", value="${booking.toDate}"></td>
            <td><input id="updateCarId", type="number", value="${booking.carId}"></td>
            <td><button class="btn3" type="submit">Spara</button></td>
        </tr>
        </table>
        </form>
        <div id="bookingUpdated"></div>`;

        document.getElementById("updateBookingForm").addEventListener("submit", (event) => updateBooking(event, id));
    }catch(error){
        console.error(error)
        option.innerHTML= "<p>FEL!</p>";
    }
}

async function updateBooking(event, id) {
event.preventDefault();

const fromDate = document.getElementById("updateFromDate").value;
const toDate = document.getElementById("updateToDate").value;
const carId = document.getElementById("updateCarId").value;

const booking = {
        fromDate: fromDate,
        toDate: toDate,
        carId: carId,
        active: true
    };
    try{
    const response = await fetch(`http://localhost:8080/api/v1/bookings/${id}`,
    { method: "PUT",
    headers:{"Content-Type": "application/json",
    ...authHeader()
    },
    body: JSON.stringify(booking)
    });
    if(response.ok){
    document.getElementById("bookingUpdated").innerHTML="<p>Bokningen är uppdaterad!</p>";
        }
    }catch(error){
    console.error(error);
    document.getElementById("bookingUpdated").innerHTML = "<p>FEL!</p>"}

}

//-- hämta alla bokningar för en specifik användare med userId

function renderBookingsWithCustomerId(){
const option = document.getElementById("bookingOption");
if(!isAdmin()) {
option.innerHTML = "<div class='messageError'> Du har inte behörighet att se den här sidan!</div>";
return;
}

option.innerHTML = `<h2>Alla bokningar för användare</h2>
                    <form id="userBookingForm">
                    <input id="userId" type="text" placeholder="Ange userId">
                    <input id="getUserBookingBtn" type="submit" value="Hämta">
                    </form>

                    <div id ="SelectedUserBookings"></div>`;

                    document.getElementById("userBookingForm").addEventListener("submit",(event) => renderUserBookings(event, "asc"));
}

async function renderUserBookings(event, order="asc"){

if(event) {
event.preventDefault();
}

const userId = document.getElementById("userId").value;
const app = document.getElementById("SelectedUserBookings");

try{
    const response = await fetch(`http://localhost:8080/api/v1/bookings/user/${userId}`,{
    headers: authHeader()});
    const bookings = await response.json();
    const sortedBookings= sortDate(bookings,order)
    let html = `<h3>Bokningar för användare ${userId}</h3>
                <button class="btn1" onclick="renderUserBookings(null, 'asc')">Äldsta bokning</button>
                <button class="btn1" onclick="renderUserBookings(null, 'desc')">Nyast bokning</button>

                <table class="table2">
                <tr>
                <th>Fr.o.m.</th>
                <th>T.o.m.</th>
                <th>Användarens Id</th>
                <th>Bilens Id</th>
                <th>Status</th>
                </tr>`;

                sortedBookings.forEach(booking => {
                html += `
                <tr>
                     <td>${booking.fromDate}</td>
                     <td>${booking.toDate}</td>
                     <td>${booking.userId}</td>
                     <td>${booking.carId}</td>
                     <td>${booking.active ? "Aktiv" : "Ej aktiv"}</td>
                </tr>

                `;});

                html += `</table>`;

                app.innerHTML = html;
                } catch(error){
                console.error(error);
                app.innerHTML = "<p>Inga bokningar hittades!</p>"
                }
}

//-- hämta alla bokningar för en inloggad användare

async function renderLoginBookings(order = "asc") {
const app = document.getElementById("bookingOption");
try{
    const response = await fetch("http://localhost:8080/api/v1/bookings/me",{
    headers: authHeader()
    });

    const bookings = await response.json();
    const sortedBookings = sortDate(bookings, order)

     let html = `<h2>Dina bokningar</h2>
                    <button class="btn1" onclick="renderLoginBookings('asc')">Äldsta bokning</button>
                    <button class="btn1" onclick="renderLoginBookings('desc')">Nyast bokning</button>
                    <table class="table2">
                    <tr>
                    <th>Bokningens id</th>
                    <th>Fr.o.m.</th>
                    <th>T.o.m.</th>
                    <th>Bilens id</th>
                    <th>Status</th>
                    </tr>`;

                    sortedBookings.forEach(booking => {
                    html += `
                    <tr>
                    <td>${booking.id}</td>
                    <td>${booking.fromDate}</td>
                    <td>${booking.toDate}</td>
                    <td>${booking.carId}</td>
                    <td>${booking.active ? "Aktiv" : "Ej aktiv"}</td>
                    </tr>`;});

                    html += `</table>`;

                    app.innerHTML = html;
                    }catch(error){
                    console.error(error);

                    app.innerHTML = "<h2>Du har inga bokningar!</h2>";}
}


//CUSTOMER FUNKTIONER

// Hämta alla användare
async function renderAllCustomers(order= "asc") {

const app = document.getElementById("customerOption");
if(!isAdmin()) {
app.innerHTML = "<div class='messageError'> Du har inte behörighet att se den här sidan!</div>";
return;
}
try{
    const response = await fetch("http://localhost:8080/api/v1/users",{
    headers: authHeader()
    });
    const customers = await response.json();
    const sortedCustomers = sortId(customers, order);
    let html = `<h2>Alla kunder</h2>
                <div class="customerList">
                <button class="btn1" onclick="renderAllCustomers('asc')">Id stigande ordning</button>
                <button class="btn1" onclick="renderAllCustomers('desc')">Id fallande ordning</button>
                <table class="table2">
                <tr>
                <th>Id</th>
                <th>Förnamn</th>
                <th>Efternamn</th>
                <th>Användarnamn</th>
                <th>Telefonnnummer</th>
                <th>Emailadress</th>
                <th>Antal ordrar</th>
                <th>Roll</th>
                <th>Uppdatera</th>
                <th>Radera</th>
                </tr>
                `;

                sortedCustomers.forEach(customer => {
                html += `<div class="customerItem">
                <tr>
                <td>${customer.id}</td>
                <td>${customer.firstName}</td>
                <td>${customer.lastName}</td>
                <td>${customer.username}</td>
                <td>${customer.phone}</td>
                <td>${customer.email}</td>
                <td>${customer.noOfOrders}</td>
                <td>${customer.role}</td>

                <td><button class="btn3" onclick="renderUpdateCustomer(${customer.id})">Uppdatera</button></td>
                <td><button class="btn2" onclick="deleteCustomer(${customer.id})">Radera</button></td>
                </tr>
                </div>`});

                html += `</table>
                        </div>`;

                app.innerHTML = html;

                }catch(error){
                console.error(error);
                app.innerHTML = "<h2>INGA KUNDER!</h2>"}
}

// hämta användare med id

function renderCustomerWithId(){

const option = document.getElementById("customerOption");
if(!isAdmin()) {
option.innerHTML = "<div class='messageError'> Du har inte behörighet att se den här sidan!</div>";
return;
}

option.innerHTML = `<h2>Aktuell kund</h2>
                    <form id="customerIdForm">
                    <input id="customerId" type="text" placeholder="Ange id">
                    <input id="selectCustomerButton" type="submit" placeholder="Hämta">
                    </form>
                    <div id="SelectedCustomer">
                    </div>`;

                    document.getElementById("customerIdForm").addEventListener("submit", renderSelectedCustomer);
}

async function renderSelectedCustomer(event) {

event.preventDefault();

const id = document.getElementById("customerId").value;
try {
const response = await fetch(`http://localhost:8080/api/v1/users/${id}`, {
headers: authHeader()
});

const customer = await response.json();

document.getElementById("SelectedCustomer").innerHTML= `
                                               <table class="table2">
                                               <tr>
                                                    <th>Förnamn</th>
                                                    <th>Efternamn</th>
                                                    <th>Användarnamn</th>
                                                    <th>telefonnummer</th>
                                                    <th>Email</th>
                                                    <th>Antal bokningar</th>
                                                    <th>Roll</th>
                                                    <th>Uppdatera</th>
                                                    <th>Radera</th>
                                               </tr>
                                               <tr>
                                                    <td>${customer.firstName}</td>
                                                    <td>${customer.lastName}</td>
                                                    <td>${customer.username}</td>
                                                    <td>${customer.phone}</td>
                                                    <td>${customer.email}</td>
                                                    <td>${customer.noOfOrders}</td>
                                                    <td>${customer.role}</td>
                                                    <td><button class="btn3" onclick ="renderUpdateCustomer(${customer.id})">Uppdatera</button></td>
                                                    <td><button class="btn2" onclick ="deleteCustomer(${customer.id})">Radera</button></td>
                                               </tr>
                                               </table>`;
}catch(error){
console.error(error)
document.getElementById("SelectedCustomer").innerHTML="<p>FEL!</p>";
}
}

// skapa ny användare

function renderCreateCustomer() {

const option = document.getElementById("customerOption");
if(!isAdmin()) {
option.innerHTML = "<div class='messageError'> Du har inte behörighet att se den här sidan!</div>";
return;
}

option.innerHTML = `<h2>Lägg till användare</h2>
                    <form id="addCustomerForm">
                    <input id="firstName" type="text" placeholder="Förnamn">
                    <input id="lastName" type="text" placeholder="Efternamn">
                    <input id="username" type="text" placeholder="Användarnamn">
                    <input id="phone" type="text" placeholder="Telefonnummer">
                    <input id="email" type="text" placeholder="Emailadress">
                    <input id="password" type="password" placeholder="Lösenord">
                    <div class="radio">
                    <label>
                    <input type="radio" name="role" id="radioUser" value="ROLE_USER" checked>User
                    </label>
                    <label>
                    <input type="radio" name="role" id="radioAdmin" value="ROLE_ADMIN">Admin
                    </label>
                    </div>
                    <input id="createCustomerButton" type="submit" placeholder="skapa">
                    </form>
                    <div id="customerCreated"></div>`;

                    document.getElementById("addCustomerForm").addEventListener("submit", addCustomer);
}

async function addCustomer(event) {
event.preventDefault();

const firstName = document.getElementById("firstName").value;
const lastName = document.getElementById("lastName").value;
const username = document.getElementById("username").value;
const phone = document.getElementById("phone").value;
const email = document.getElementById("email").value;
const password = document.getElementById("password").value;
const role = document.querySelector("input[name='role']:checked").value;

const customer = {
firstName : firstName,
lastName : lastName,
username : username,
phone : phone,
email : email,
password : password,
noOfOrders : 0,
role : role,
    };
try{
    const response = await fetch("http://localhost:8080/api/v1/users",{
    method: "POST",
    headers: {
    ...authHeader(),
    "Content-Type": "application/json"},
    body: JSON.stringify(customer)});
    if(response.ok) {
        document.getElementById("customerCreated").innerHTML = "<p>Användare skapad!</p>"
        }else{
        document.getElementById("customerCreated").innerHTML="<p>FEL! Kunde inte skapa användare!"
        }
    }catch(error){
    console.error(error);
        document.getElementById("customerCreated").innerHTML="<p>FEL!</p>"}
    }

async function deleteCustomer(id){

try{
    const response = await fetch(`http://localhost:8080/api/v1/users/${id}`,
    {
    method: "DELETE",
    headers: authHeader()});
    if(response.ok) {
    alert("Användaren har raderats!");
    renderAllCustomers();}
    else{
    alert("FEL! Användaren kunde inte raderas!");}

}catch(error){
console.error(error);
 alert("FEL!");
}
}

// uppdatera befintlig användare

async function renderUpdateCustomer(id){
const option = document.getElementById("customerOption");
if(!isAdmin()) {
option.innerHTML = "<div class='messageError'> Du har inte behörighet att se den här sidan!</div>";
return;
}

try{
    const response = await fetch(`http://localhost:8080/api/v1/users/${id}`,{
    headers: authHeader()
    });
    const customer = await response.json();

    option.innerHTML = `<h2>Uppdatera kunduppgifter</h2>
                        <form id="updateCustomerForm">
                        <label for="newFirstName" class="label">Förnamn</label>
                        <input id="newFirstName" type="text" value="${customer.firstName}">
                        <label for="newLastName" class="label">Efternamn</label>
                        <input id="newLastName" type="text" value="${customer.lastName}">
                        <label for="newUserName" class="label">Användarnamn</label>
                        <input id="newUserName" type="text" value="${customer.username}">
                        <label for="newPhone" class="label">Telefonnummer</label>
                        <input id="newPhone" type="text" value="${customer.phone}">
                        <label for="newEmail" class="label">Email</label>
                        <input id="newEmail" type="text" value="${customer.email}">
                        <label for="newPassword" class="label">Lösenord</label>
                        <input id="newPassword" type="password" value="">
                        <input id="updateCustomerButton" type="submit" value="Uppdatera">
                        </form>
                        <div id="customerUpdated"></div>`;

                        document.getElementById("updateCustomerForm").addEventListener("submit", (event)=> updateCustomer(event,id));
    }catch(error){
    console.error(error);
    option.innerHTML = "<p>FEL!</p>";}

}

async function updateCustomer(event, id){
event.preventDefault();

const customer={

firstName: document.getElementById("newFirstName").value,
lastName: document.getElementById("newLastName").value,
username: document.getElementById("newUserName").value,
phone: document.getElementById("newPhone").value,
email: document.getElementById("newEmail").value,
password: document.getElementById("newPassword").value
};
try{
const response = await fetch(`http://localhost:8080/api/v1/users/${id}`,{
    method: "PUT",
    headers:{
    "Content-Type": "application/json",
    ...authHeader()},
    body: JSON.stringify(customer)
    });
    if(response.ok){
    document.getElementById("customerUpdated").innerHTML="Uppdaterat!";
    }else{
        document.getElementById("customerUpdated").innerHTML="Kunde ej uppdatera!";}

    }catch(error){
    console.error(error);
    document.getElementById("customerUpdated").innerHTML="FEL!";}
}

window.renderUpdateBooking = renderUpdateBooking;
window.deleteBooking = deleteBooking;
window.returnBooking = returnBooking;
window.updateBooking = updateBooking;
window.renderCreateBooking = renderCreateBooking;
window.createBooking = createBooking;
window.logout = logout;
window.renderAllBookings = renderAllBookings;
window.renderAllActiveBookings = renderAllActiveBookings;
window.renderLoginBookings = renderLoginBookings;
window.renderUserBookings = renderUserBookings;
window.renderBookingsWithCustomerId = renderBookingsWithCustomerId;
window.renderUpdateCustomer = renderUpdateCustomer;
window.deleteCustomer = deleteCustomer;
window.renderAllCars = renderAllCars;
window.renderAllCustomers = renderAllCustomers;
window.renderUpdateCar = renderUpdateCar;