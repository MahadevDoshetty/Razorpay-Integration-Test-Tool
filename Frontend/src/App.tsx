import { useState } from 'react'

import './App.css'

function App() {
  const [amount, setAmount] = useState<number>(0);
  const [message, setMessage] = useState("");
  const [couponcode, setCouponcode] = useState("");
  const handleClick = async (e: any) => {
    e.preventDefault();
    const response = await fetch(`${import.meta.env.VITE_BACKEND_SERVER}/create-order`, {
      headers: {
        "content-type": "application/json"
      },
      method: "POST",
      body: JSON.stringify({
        amount,
        couponcode
      })
    })
    const data = await response.json();
    setMessage(data.message);
    const options = {
      key: import.meta.env.VITE_Razorpay_ID,
      amount: data.order.amount,
      currency: "INR",
      name: "Rank2Seat",
      description: "Batch Fee",
      order_id: data.order.id,
      handler: async function (response: any) {
        const fetchedResponse = await fetch(`${import.meta.env.VITE_BACKEND_SERVER}/payment-verification`, {
          headers: {
            "content-type": "application/json",
          },
          method: "POST",
          body: JSON.stringify(response)
        })
        const data = await fetchedResponse.json();
        setMessage(data.message);
        if (fetchedResponse.ok) {
          window.location.href = `${import.meta.env.VITE_BACKEND_SERVER}/batch-access`
        }
      },
      theme: {
        color: "black",
      }
    };
    const rzp = new window.Razorpay(options);
    rzp.open();
  }
  return (
    <>
      <div>
        <h2>Payment Gateway Integration</h2>
        <input type="number" value={amount} onChange={(e) => setAmount(Number(e.target.value))} /> <br />
        <input type="text" placeholder='Coupon Code' value={couponcode} onChange={(e) => setCouponcode(e.target.value)} /><br />
        <button type='submit' onClick={handleClick} >Pay Now</button>
        <h2>{message}</h2>
      </div>
    </>
  )
}

export default App
