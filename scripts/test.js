
function compute() {
    let v = document.getElementById("testpage"); // get form's value
    if (v.innerHTML === "happy birthday"){
        v.innerHTML = g;
    }else{
        v.innerHTML = "happy birthday"
    }
}
let g = document.getElementById("testpage").innerHTML;
