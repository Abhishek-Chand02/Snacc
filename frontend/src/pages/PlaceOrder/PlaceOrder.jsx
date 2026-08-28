import React, { useState, useEffect, useContext } from 'react'
import './PlaceOrder.css'
import { StoreContext } from '../../Context/StoreContext'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'

const PlaceOrder = () => {
  const { getTotalCartAmount, token, food_list, cartItems, setCartItems, url, discount, promoCode } = useContext(StoreContext);
  const [isPlacing, setIsPlacing] = useState(false);
  const [data, setData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    street: "",
    city: "",
    state: "",
    zipcode: "",
    country: "",
    phone: ""
  });

  const onChangeHandler = (event) => {
    const name = event.target.name;
    const value = event.target.value;
    setData(data => ({ ...data, [name]: value }))
  };

  const placeOrder = async (event) => {
    event.preventDefault();
    let orderItems = [];
    food_list.map((item) => {
      if (cartItems[item._id] > 0) {
        let itemInfo = { ...item, quantity: cartItems[item._id] };
        orderItems.push(itemInfo);
      }
    });

    const subtotal = getTotalCartAmount();
    const finalAmount = Math.max(0, subtotal + 2 - (discount || 0));

    let orderData = {
      address: data,
      items: orderItems,
      amount: finalAmount,
      promoCode: promoCode || null,
      discount: discount || 0,
      paymentMethod: "COD"
    };

    try {
      setIsPlacing(true);
      const response = await axios.post(url + "/api/order/place", orderData, { headers: { token } });

      if (response.data.success) {
        setCartItems({});
        navigate("/myorders");
      } else {
        alert(response.data.message || "Error placing order. Please try again.");
      }
    } catch (error) {
      console.error("Order error:", error);
      alert(error.response?.data?.message || "Failed to place order. Please try again.");
    } finally {
      setIsPlacing(false);
    }
  };

  const navigate = useNavigate();

  useEffect(() => {
    if (!token) {
      navigate('/cart');
    } else if (getTotalCartAmount() === 0) {
      navigate('/cart');
    }
  }, [token]);

  const subtotal = getTotalCartAmount();
  const deliveryFee = subtotal === 0 ? 0 : 2;
  const total = subtotal === 0 ? 0 : Math.max(0, subtotal + deliveryFee - (discount || 0));

  return (
    <form onSubmit={placeOrder} className='place-order'>
      <div className="place-order-left">
        <p className="title">Delivery Information</p>
        <div className="multi-fields">
          <input required name='firstName' onChange={onChangeHandler} value={data.firstName} type="text" placeholder='First Name' />
          <input required name='lastName' onChange={onChangeHandler} value={data.lastName} type="text" placeholder='Last Name' />
        </div>
        <input required name='email' onChange={onChangeHandler} value={data.email} type="email" placeholder='Email Address' />
        <input required name='street' onChange={onChangeHandler} value={data.street} type="text" placeholder='Street' />
        <div className="multi-fields">
          <input required name='city' onChange={onChangeHandler} value={data.city} type="text" placeholder='City' />
          <input required name='state' onChange={onChangeHandler} value={data.state} type="text" placeholder='State' />
        </div>
        <div className="multi-fields">
          <input required name='zipcode' onChange={onChangeHandler} value={data.zipcode} type="text" placeholder='Zip code' />
          <input required name='country' onChange={onChangeHandler} value={data.country} type="text" placeholder='Country' />
        </div>
        <input required name='phone' onChange={onChangeHandler} value={data.phone} type="text" placeholder='Phone' />
      </div>
      <div className="place-order-right">
        <div className="cart-total">
          <h2>Cart Totals</h2>
          <div>
            <div className='cart-total-details'>
              <p>Subtotal</p>
              <p>${subtotal}</p>
            </div>
            <hr />
            <div className='cart-total-details'>
              <p>Delivery Fee</p>
              <p>${deliveryFee}</p>
            </div>
            {discount > 0 && (
              <>
                <hr />
                <div className='cart-total-details discount-row' style={{ color: '#2e7d32' }}>
                  <p>Discount ({promoCode})</p>
                  <p>-${discount}</p>
                </div>
              </>
            )}
            <hr />
            <div className='cart-total-details'>
              <b>Total</b>
              <b>${total}</b>
            </div>
          </div>

          <div className="payment-method-container">
            <h3>Payment Method</h3>
            <div className="payment-option selected">
              <span className="dot active"></span>
              <p>Cash on Delivery (COD)</p>
            </div>
          </div>

          <button type='submit' disabled={isPlacing}>
            {isPlacing ? "PLACING ORDER..." : "PLACE ORDER (CASH ON DELIVERY)"}
          </button>
        </div>
      </div>
    </form>
  );
};

export default PlaceOrder;