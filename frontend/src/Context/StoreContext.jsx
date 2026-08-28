import { createContext, useEffect, useState } from "react";
import axios from "axios";
import { food_list as default_food_list } from "../assets/assets";

export const StoreContext = createContext(null);

const StoreContextProvider = (props) => {
    const [cartItems, setCartItems] = useState({});
    const url = "http://localhost:4000";
    const [token, setToken] = useState("");
    const [food_list, setFoodList] = useState(default_food_list);

    const addToCart =async (itemId) =>{  
        if (!cartItems[itemId]) {  
            setCartItems((prev)=>({...prev,[itemId]:1}))  
        }  
        else {  
            setCartItems((prev)=>({...prev,[itemId]:prev[itemId]+1}))  
        } 
        if (token){
            await axios.post(url+"/api/cart/add",{itemId},{headers:{token}})
        }
    }  
  
    const removeFromCart = async(itemId) => {
        setCartItems((prev)=>({...prev,[itemId]:prev[itemId]-1}))  
        if (token) {
            await axios.post(url+"/api/cart/remove",{itemId},{headers:{token}})
        }
    }  



    const [promoCode, setPromoCode] = useState("");
    const [discount, setDiscount] = useState(0);
    const [promoMessage, setPromoMessage] = useState("");

    const applyPromoCode = (code) => {
        const cleaned = code.trim().toUpperCase();
        const subtotal = getTotalCartAmount();

        if (subtotal === 0) {
            setPromoMessage({ type: "error", text: "Add items to cart before applying promo code!" });
            return false;
        }

        if (cleaned === "SNACC10" || cleaned === "TOMATO10") {
            const disc = Math.round(subtotal * 0.10);
            setPromoCode("SNACC10");
            setDiscount(disc);
            setPromoMessage({ type: "success", text: `Promo code 'SNACC10' applied: 10% off (-$${disc})` });
            return true;
        } else if (cleaned === "SNACC20" || cleaned === "TOMATO20") {
            const disc = Math.round(subtotal * 0.20);
            setPromoCode("SNACC20");
            setDiscount(disc);
            setPromoMessage({ type: "success", text: `Promo code 'SNACC20' applied: 20% off (-$${disc})` });
            return true;
        } else if (cleaned === "FREEDEL") {
            setPromoCode(cleaned);
            setDiscount(2);
            setPromoMessage({ type: "success", text: `Promo code 'FREEDEL' applied: Free Delivery (-$2)` });
            return true;
        } else if (cleaned === "GREATSTACK") {
            const disc = Math.round(subtotal * 0.15);
            setPromoCode(cleaned);
            setDiscount(disc);
            setPromoMessage({ type: "success", text: `Promo code 'GREATSTACK' applied: 15% off (-$${disc})` });
            return true;
        } else if (cleaned === "SAVE5") {
            const disc = Math.min(5, subtotal);
            setPromoCode(cleaned);
            setDiscount(disc);
            setPromoMessage({ type: "success", text: `Promo code 'SAVE5' applied: $5 off (-$${disc})` });
            return true;
        } else {
            setPromoMessage({ type: "error", text: "Invalid promo code! Try SNACC10, SNACC20, or FREEDEL" });
            return false;
        }
    };

    const removePromoCode = () => {
        setPromoCode("");
        setDiscount(0);
        setPromoMessage("");
    };

    const getTotalCartAmount = () => {
        let totalAmount = 0;
        for (const item in cartItems) {
            if (cartItems[item] > 0) {
                let itemInfo = food_list.find((product) => product._id === item);
                if (itemInfo) {
                    totalAmount += itemInfo.price * cartItems[item];
                }
            }
        }
        return totalAmount;
    }

    const fetchFoodList = async () => {
        try {
            const response = await axios.get(url + "/api/food/list");
            if (response.data && response.data.data && response.data.data.length > 0) {
                setFoodList(response.data.data);
            }
        } catch (error) {
            console.log("Backend not connected, using default food list");
        }
    }

    const loadCartData = async (token) => {
        try {
            const response = await axios.post(url + "/api/cart/get", {}, { headers: { token } });
            if (response.data && response.data.cartData) {
                setCartItems(response.data.cartData);
            }
        } catch (error) {
            console.log("Error loading cart data:", error);
        }
    }

    useEffect(() => {
        async function loadData() {
            await fetchFoodList();
            if (localStorage.getItem("token")) {
                setToken(localStorage.getItem("token"));
                await loadCartData(localStorage.getItem("token"));
            }
        }
        loadData();
    }, [])

    const contextValue = {  
        food_list,  
        cartItems,  
        setCartItems,  
        addToCart,  
        removeFromCart,
        getTotalCartAmount,
        url,
        token,
        setToken,
        promoCode,
        discount,
        promoMessage,
        applyPromoCode,
        removePromoCode
    } 
    return (
        <StoreContext.Provider value={contextValue}>
            {props.children}
        </StoreContext.Provider>
    )
}

export default StoreContextProvider;