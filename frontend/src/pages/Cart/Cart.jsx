import React, { useContext, useState } from 'react'
import './Cart.css'
import { StoreContext } from '../../Context/StoreContext'
import { useNavigate } from 'react-router-dom';

const Cart = () => {

  const {
    cartItems,
    food_list,
    removeFromCart,
    getTotalCartAmount,
    url,
    promoCode,
    discount,
    promoMessage,
    applyPromoCode,
    removePromoCode
  } = useContext(StoreContext);
  
  const [inputCode, setInputCode] = useState("");
  const navigate = useNavigate();

  const handlePromoSubmit = (e) => {
    e.preventDefault();
    if (inputCode.trim()) {
      applyPromoCode(inputCode);
    }
  };

  const subtotal = getTotalCartAmount();
  const deliveryFee = subtotal === 0 ? 0 : 2;
  const total = subtotal === 0 ? 0 : Math.max(0, subtotal + deliveryFee - discount);

  return (
    <div className='cart'>
      <div className="cart-items">
        <div className="cart-items-title">
          <p>Items</p>
          <p>Title</p>
          <p>Price</p>
          <p>Quantity</p>
          <p>Total</p>
          <p>Remove</p>
        </div>
        <br></br>
        <hr></hr>
        {food_list.map((item, index) => {
          if (cartItems[item._id] > 0) {
            return (
              <div key={item._id || index}>
                <div className="cart-items-title cart-items-item">
                  <img src={(typeof item.image === 'string' && !item.image.includes('/') && !item.image.startsWith('data:')) ? `${url}/images/${item.image}` : item.image} alt='' />
                  <p>{item.name}</p>
                  <p>${item.price}</p>
                  <p>{cartItems[item._id]}</p>
                  <p>${item.price * cartItems[item._id]}</p>
                  <p onClick={() => removeFromCart(item._id)} className='cross'>x</p>
                </div>
                <hr />
              </div>
            )
          }
        })}
      </div>
      <div className="cart-bottom">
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
                <div className='cart-total-details discount-row'>
                  <p>Discount ({promoCode}) <span onClick={removePromoCode} className='remove-promo'>(Remove)</span></p>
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
          <button onClick={() => navigate('/order')}>PROCEED TO CHECKOUT</button>
        </div>
        <div className='cart-promocode'>
          <div>
            <p>If you have a promo code, Enter it here</p>
            <form onSubmit={handlePromoSubmit} className='cart-promocode-input'>
              <input
                type='text'
                placeholder='Promo code (e.g. SNACC10, FREEDEL)'
                value={inputCode}
                onChange={(e) => setInputCode(e.target.value)}
              />
              <button type='submit'>Submit</button>
            </form>
            {promoMessage && (
              <p className={`promo-msg ${promoMessage.type === 'success' ? 'promo-success' : 'promo-error'}`}>
                {promoMessage.text}
              </p>
            )}
            <div className='promo-hints'>
              <small>Available codes: <b onClick={() => { setInputCode("SNACC10"); applyPromoCode("SNACC10"); }}>SNACC10</b> (10% off), <b onClick={() => { setInputCode("SNACC20"); applyPromoCode("SNACC20"); }}>SNACC20</b> (20% off), <b onClick={() => { setInputCode("FREEDEL"); applyPromoCode("FREEDEL"); }}>FREEDEL</b> (Free Del)</small>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Cart;