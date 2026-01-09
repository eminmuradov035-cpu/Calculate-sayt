let expenses = []
let editingId = null

const nameInput = document.getElementById("name")
const amountInput = document.getElementById("amount")
const categoryInput = document.getElementById("category")
const dateInput = document.getElementById("date")
const addBtn = document.getElementById("addBtn")
const list = document.getElementById("expenseList")
const total = document.getElementById("total")

const categoryFilter = document.getElementById("categoryFilter")
const showSummaryBtn = document.getElementById("showSummaryBtn")
const categorySummary = document.getElementById("categorySummary")

const isValidDate = (date) => !isNaN(new Date(date).getTime())

const render = (data) => {
  list.innerHTML = ""
  total.textContent = calculateTotal(data)

  data.forEach(exp => {
    const li = document.createElement("li")
    li.className = "flex justify-between items-center border p-2 rounded"

    li.innerHTML = `
      <span>
        <strong>${exp.name}</strong> — ${exp.amount} USD
        <span class="text-sm text-gray-500">
          (${exp.category} | ${exp.date})
        </span>
      </span>
      <div class="flex gap-2">
        <button
          class="bg-blue-500 text-white font-bold px-3 py-1 rounded-xl hover:bg-blue-600 transition"
          onclick="editExpense('${exp.id}')"
        >Edit</button>
        <button 
          class="bg-red-500 text-white font-bold px-3 py-1 rounded-xl hover:bg-red-600 transition"
          onclick="removeExpense('${exp.id}')"
        >Delete</button>
      </div>
    `
    list.appendChild(li)
  })
}

const addExpense = (expense) => {
  if (!expense.name || !expense.category || !isValidDate(expense.date) || expense.amount <= 0) return expenses
  return [...expenses, expense]
}

const deleteExpense = (data, id) =>
  data.some(e => e.id === id) ? data.filter(e => e.id !== id) : data

const updateExpense = (data, id, updates) =>
  data.map(exp => {
    if (exp.id !== id) return exp
    if (updates.amount !== undefined && updates.amount <= 0) return exp
    return { ...exp, ...updates }
  })

const calculateTotal = (data) => data.reduce((sum, e) => sum + e.amount, 0)

const groupByCategory = (data) =>
  data.reduce((acc, e) => {
    acc[e.category] = (acc[e.category] || 0) + e.amount
    return acc
  }, {})

const filterExpenses = (data, filters) =>
  data.filter(e => {
    if (filters.category && e.category !== filters.category) return false
    return true
  })

addBtn.addEventListener("click", () => {
  const expenseData = {
    name: nameInput.value.trim(),
    amount: Number(amountInput.value),
    category: categoryInput.value,
    date: dateInput.value
  }

  if (editingId) {
    expenses = updateExpense(expenses, editingId, expenseData)
    editingId = null
    addBtn.textContent = "Add"
  } else {
    const expense = { id: crypto.randomUUID(), ...expenseData }
    const newExpenses = addExpense(expense)
    if (newExpenses !== expenses) expenses = newExpenses
  }

  render(expenses)

  nameInput.value = ""
  amountInput.value = ""
  categoryInput.value = ""
  dateInput.value = ""
})

window.editExpense = (id) => {
  const expense = expenses.find(e => e.id === id)
  if (!expense) return
  nameInput.value = expense.name
  amountInput.value = expense.amount
  categoryInput.value = expense.category
  dateInput.value = expense.date
  editingId = id
  addBtn.textContent = "Save"
}

window.removeExpense = (id) => {
  expenses = deleteExpense(expenses, id)
  render(expenses)
}

showSummaryBtn.addEventListener("click", () => {
  const selectedCategory = categoryFilter.value
  let filtered = expenses
  if (selectedCategory) filtered = filterExpenses(expenses, { category: selectedCategory })

  const totalAmount = calculateTotal(filtered)
  const summaryByCategory = groupByCategory(filtered)

  let html = `<p class="font-semibold">Total: ${totalAmount} USD</p>`
  html += "<ul class='list-disc pl-5'>"
  for (const cat in summaryByCategory) {
    html += `<li>${cat}: ${summaryByCategory[cat]} USD</li>`
  }
  html += "</ul>"

  categorySummary.innerHTML = html
})
