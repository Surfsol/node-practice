const A = [ 3, -4, 5, 1, -6, 2, 1];

const equilibrium = (A) => {
    if (A.length === 1) return 1
    if (A.length === 2) return -1
    let sum = 0
    for (let i=0; i< A.length; i++){
        sum = sum + A[i]
    }
    console.log('total', sum)
    for (let y=0; y< A.length; y++){
       
        if(sum + A[y] === 0) {
            return y
        } else {
            sum = sum - A[y]
        }
    }
    return -1
}

console.log(equilibrium(A))