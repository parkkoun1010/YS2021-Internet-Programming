const express = require('express');
const ejs = require('ejs');
const app = express();
const sqlite3 = require('sqlite3');
const sqlite = require('sqlite');
const fs = require('fs');

app.use(express.json());
app.use(express.urlencoded({extended:true}));

app.set("view engine", 'ejs');
app.use(express.static(__dirname + '/public/'));

async function getDBConnection() {
    const db = await sqlite.open({
        filename: 'product.db',
        driver: sqlite3.Database
    });
    return db;
}

app.get('/', async (req, res) => {
    let db = await getDBConnection();
    let result = await db.all(`select * from product`);
    await db.close();
    res.render('index', { result });
})

app.get('/login', (req, res) => {
    res.render('login', {});
})

app.get('/signup', (req, res) => {
    res.render('signup', {});
})

app.get('/search', async (req, res) => {
    let db = await getDBConnection();
    const {category, query}=req.query;
    let result=null;
    console.log('category: '+category+' | query: '+query);
    if (category === 'All' && query === '') {
        result = await db.all(`select * from product`);
    }
    else if(category === 'All' && query!==''){
        result = await db.all(`select * from product where product_title LIKE '%${query}%' OR product_artist LIKE '%${query}%'`);
    }
    else{
        if(query ===''){
            console.log('in');
            result = await db.all(`select * from product where product_category = '${category}'`);
        }
        else{
            result = await db.all(`select * from product where product_category='${category}' AND (product_title LIKE '%${query}%' OR product_artist LIKE '%${query}%')`);
        }
    }
    await db.close();
    console.log(result);
    res.render('index',{result});
})

app.get('/product/:product_id',async (req,res)=>{
    let db = await getDBConnection();
    const id=req.params.product_id;
    let result = await db.all(`select * from product where product_id=${req.params.product_id}`);
    await db.close();
    const dataBuffer = fs.readFileSync('comment.json')
    const dataString = dataBuffer.toString()
    const dataJSON = JSON.parse(dataString);
    const infoJSON = dataJSON[id-1];
    // const newJSON = {result, infoJSON};
    // console.log(newJSON);
    res.render('product',{result,infoJSON});
})

app.post('/addcomment',async (req,res)=>{
    const {id, comment} = req.body;
    // if(!req.body?.comment){
    //     res.status(400).send("400 에러! comment가 post body에 없습니다.");
    //     return;
    // }
    const dataBuffer = fs.readFileSync('comment.json')
    const dataString = dataBuffer.toString()
    const dataJSON = JSON.parse(dataString)
    dataJSON[id-1].comments.push(comment);
    const addedDataJSON = JSON.stringify(dataJSON)
    fs.writeFileSync("comment.json",addedDataJSON, (error,data)=>{
        if(error){
            res.status(500).send("500 서버 에러!");
        }
        else{
            res.status(201).send("파일 생성")
        }
    })
    res.json(addedDataJSON);
})




const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log('서버가 실행됐습니다.');
    console.log(`서버주소: http://localhost:${PORT}`);
});