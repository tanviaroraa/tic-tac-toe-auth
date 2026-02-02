let aiBoard = ["","","","","","","","",""];
let aiGameOver = false;
let currentLevel = "medium";

/* counts */
let aiWinCount = 0;   // user lost
let tieCount   = 0;   // tie
let mercyMode  = false;

const aiWins = [
[0,1,2],[3,4,5],[6,7,8],
[0,3,6],[1,4,7],[2,5,8],
[0,4,8],[2,4,6]
];

function startAI(level){

    currentLevel = level;

    document.getElementById("aiSelect").style.display="none";

    aiBoard = ["","","","","","","","",""];
    aiGameOver = false;

    document.querySelectorAll(".ai-cell").forEach(c=>{
        c.innerText="";
        c.classList.remove("x","o","win");
    });

    document.getElementById("aiOverlay").classList.remove("show");

    /* mercy rules
       1 tie + 1 lose
       OR 2 tie
       OR 2 lose
    */
    if(
        (aiWinCount >= 1 && tieCount >= 1) ||
        (tieCount   >= 2) ||
        (aiWinCount >= 2)
    ){
        mercyMode = true;
    }else{
        mercyMode = false;
    }

    document.getElementById("aiStatus").innerText =
        "You = X , AI = O ("+level+")";
}

function aiMove(i){

    if(aiGameOver) return;
    if(aiBoard[i] !== "") return;

    /* player move */
    aiBoard[i] = "X";
    draw(i,"X");

    if(check("X")){
        endAI("You Win!");
        return;
    }

    if(full()){
        endAI("It's a Tie!");
        return;
    }

    let move;

    /* Easy = always stupid */
    if(currentLevel === "easy"){
        move = randomEmpty();
    }

    /* mercy mode – force weak AI */
    else if(mercyMode){
        move = randomEmpty();
    }

    /* normal */
    else if(currentLevel === "medium"){
        move = mediumMove();
    }else{
        move = hardMove();
    }

    aiBoard[move] = "O";
    draw(move,"O");

    if(check("O")){
        endAI("You Lose!");
        return;
    }

    if(full()){
        endAI("It's a Tie!");
        return;
    }
}

/* ---------------- helpers ---------------- */

function draw(i,v){
    const c = document.querySelectorAll(".ai-cell")[i];
    c.innerText = v;
    c.classList.add(v==="X"?"x":"o");
}

function full(){
    return aiBoard.every(v=>v!=="");
}

function check(p){

    for(const w of aiWins){
        if(aiBoard[w[0]]===p &&
           aiBoard[w[1]]===p &&
           aiBoard[w[2]]===p){

            w.forEach(i=>{
                document.querySelectorAll(".ai-cell")[i]
                .classList.add("win");
            });

            return true;
        }
    }
    return false;
}

function endAI(text){

    aiGameOver = true;

    if(text === "You Lose!"){
        aiWinCount++;
    }
    else if(text === "It's a Tie!"){
        tieCount++;
    }
    else{
        /* user win → reset counters */
        aiWinCount = 0;
        tieCount   = 0;
    }

    document.getElementById("aiFinal").innerText = text;
    document.getElementById("aiOverlay").classList.add("show");
}

/* ---------------- EASY is handled directly ---------------- */

/* ---------------- MEDIUM (human-like, not obvious) ---------------- */

function mediumMove(){

    let m = findMove("O");   // try win
    if(m !== -1) return m;

    m = findMove("X");      // try block
    if(m !== -1) return m;

    if(aiBoard[4] === "") return 4;   // center

    const corners = [0,2,6,8].filter(i=>aiBoard[i]==="");
    if(corners.length){
        return corners[Math.floor(Math.random()*corners.length)];
    }

    return randomEmpty();
}

/* ---------------- HARD (minimax) ---------------- */

function hardMove(){

    let best = -Infinity;
    let move = 0;

    for(let i=0;i<9;i++){
        if(aiBoard[i]===""){
            aiBoard[i]="O";
            let score = minimax(false);
            aiBoard[i]="";
            if(score > best){
                best = score;
                move = i;
            }
        }
    }
    return move;
}

function minimax(isMax){

    if(checkSim("O")) return 1;
    if(checkSim("X")) return -1;
    if(full()) return 0;

    if(isMax){
        let best = -Infinity;
        for(let i=0;i<9;i++){
            if(aiBoard[i]===""){
                aiBoard[i]="O";
                best = Math.max(best, minimax(false));
                aiBoard[i]="";
            }
        }
        return best;
    }else{
        let best = Infinity;
        for(let i=0;i<9;i++){
            if(aiBoard[i]===""){
                aiBoard[i]="X";
                best = Math.min(best, minimax(true));
                aiBoard[i]="";
            }
        }
        return best;
    }
}

function checkSim(p){
    for(const w of aiWins){
        if(aiBoard[w[0]]===p &&
           aiBoard[w[1]]===p &&
           aiBoard[w[2]]===p)
            return true;
    }
    return false;
}

/* ---------------- utility ---------------- */

function findMove(p){

    for(const w of aiWins){

        const a = [aiBoard[w[0]],aiBoard[w[1]],aiBoard[w[2]]];

        if(a.filter(v=>v===p).length===2 && a.includes("")){
            if(aiBoard[w[0]]==="") return w[0];
            if(aiBoard[w[1]]==="") return w[1];
            if(aiBoard[w[2]]==="") return w[2];
        }
    }
    return -1;
}

function randomEmpty(){

    let e = [];

    for(let i=0;i<9;i++){
        if(aiBoard[i]==="") e.push(i);
    }

    return e[Math.floor(Math.random()*e.length)];
}
