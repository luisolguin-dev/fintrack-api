import express from "express"; 
import type { Request, Response } from "express"; 

const app = express(); 
const PORT = 3000; 

//THIS LINE LETS EXPRESS READ JSON FROM REQUESTS

app.use(express.json()); 

interface Transaction {
    id: number;  
    description: string;
    amount: number; 
    type: "income" | "expense"; 
    category: string; 
    date: string;  
}

//MOCK DATA

let transactions: Transaction[] = [
    {
        id: 1, 
        description: "Salary", 
        amount: 1500000, 
        type: "income", 
        category: "work", 
        date: "2024-01-15"
    }, 
    {
        id: 2, 
        description: "Supermarket",  
        amount: 45000, 
        type: "expense", 
        category: "food",
        date: "2024-01-16" 

    }, 
    {
        id: 3, 
        description: "Netflix", 
        amount: 9000, 
        type: "expense", 
        category: "entertainment", 
        date: "2024-01-17"
    }
];


app.get("/", (req: Request, res: Response) => {
    res.status(200).json({ message: "Welcome to FinTrack API" }); 
}); 

app.get("/transactions", (req: Request, res: Response) => {
    const { type } = req.query;
    if ( type ) {
        const filtered = transactions.filter(t => t.type === type); 
        res.status(200).json({
            transactions: filtered,
            total: filtered.length
        });
        return; 
    }
    res.status(200).json({
        transactions: transactions, 
        total: transactions.length
    }); 
}); 

app.get("/transactions/:id", (req: Request, res: Response) => {
    const id = Number(req.params.id); 
    const transaction = transactions.find(t => t.id === id);
    if (!transaction) {
        res.status(404).json({
            message: "Transaction not found"
        });
        return; 
    }   
    res.status(200).json({
        transaction: transaction
    });

});


app.post("/transactions/", (req: Request, res: Response) => {
    const { description, amount, type, category } = req.body; 

    if ( !description || !amount || !type || !category ){
        res.status(400).json({
            message: "Missing required fields"
        });
        return; 
    }

    if (type !== "income" && type !== "expense"){
        res.status(400).json({ message: "Invalid type"});
        return; 
    }

    const newTransaction: Transaction = {
        id: transactions.length + 1, 
        description: description, 
        amount: amount, 
        type: type, 
        category: category,
        date: new Date().toISOString()
    };
    
    transactions.push(newTransaction); 
    
    res.status(201).json({
        newTransaction
    });
});


app.patch("/transactions/:id", (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const index = transactions.findIndex(t => t.id === id); 
    if (index === -1) {
        res.status(404).json({message: "Transaction wasn't found"});
        return
    }
    transactions[index] = {...transactions[index], ...req.body};
    res.status(200).json({
        message: "Transaction updated", 
        transaction: transactions[index]
    })

})


app.get("/summary/", (req: Request, res: Response) => {
    const totalIncome = transactions.filter(t => t.type === "income")
                                    .reduce((acc, curr) => {
                                    return acc + curr.amount; 
                                    }, 0);
    
    const totalExpenses = transactions.filter(t => t.type === "expense")
                                    .reduce((acc, curr) => {
                                    return acc + curr.amount; 
                                    }, 0); 

    const balance = totalIncome - totalExpenses; 

    res.status(200).json({
        totalIncome, 
        totalExpenses, 
        balance
    });
                
})


app.delete("/transactions/:id", (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const index = transactions.findIndex(t => t.id === id);
    if (index === -1){
        res.status(404).json({
            message: "Transaction wasn't found"
        })
        return; 
    };
    
    transactions.splice(index, 1); 
    res.status(200).json({
        message: "Transaction deleted",
    })
})

//start server


app.listen(PORT, () => {
    console.log(`FinTrack API running on http://localhost:${3000}`); 
}); 