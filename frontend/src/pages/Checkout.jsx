import React, { useState, useContext } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { clearCart } from '../redux/cartSlice';

const Checkout = () => {
  const { user } = useContext(AuthContext);
  const cartItems = useSelector((state) => state.cart.cartItems);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [address, setAddress] = useState({
    fullName: '', street: '', city: '', postalCode: '', country: ''
  });

  const totalPrice = cartItems.reduce((acc, item) => acc + item.price * item.qty, 0);

  const handlePayment = async () => {
    try {
      const orderRes = await fetch('/api/payment/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: totalPrice })
      });
      const orderData = await orderRes.json();

      if (!orderRes.ok) {
        // Razorpay unconfigured exception handler
        const fallback = window.confirm("Razorpay keys unconfigured on backend. Use Student Bypass Mode to place test order?");
        if (fallback) {
          return bypassPayment();
        } else {
          return alert("Payment failed to initialize");
        }
      }

      const options = {
        key: 'rzp_test_dummykey123', // Student dummy fallback
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'ShopNest',
        description: 'Test Transaction',
        order_id: orderData.id,
        handler: async function (response) {
          const verifyRes = await fetch('/api/payment/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(response)
          });
          if (verifyRes.ok) {
            const saveOrderRes = await fetch('/api/orders', {
              method: 'POST',
              headers: { 
                'Content-Type': 'application/json',
                Authorization: `Bearer ${user.token}`
              },
              body: JSON.stringify({
                items: cartItems,
                totalAmount: totalPrice,
                address,
                paymentId: response.razorpay_payment_id
              })
            });

            if (saveOrderRes.ok) {
              dispatch(clearCart());
              navigate('/ordersuccess');
            } else {
              alert('Order saving failed');
            }
          } else {
            alert('Payment verification failed');
          }
        },
        prefill: {
          name: address.fullName,
          email: user?.email,
          contact: '9999999999'
        },
        theme: {
          color: '#f97316'
        }
      };
      
      const rzp1 = new window.Razorpay(options);
      rzp1.open();
    } catch (error) {
      console.error(error);
    }
  };

  const bypassPayment = async () => {
    const saveOrderRes = await fetch('/api/orders', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        Authorization: `Bearer ${user.token}`
      },
      body: JSON.stringify({
        items: cartItems,
        totalAmount: totalPrice,
        address,
        paymentId: 'bypass_txn_' + Date.now()
      })
    });
    if (saveOrderRes.ok) {
      dispatch(clearCart());
      navigate('/ordersuccess');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!user) {
      alert("Please login first");
      navigate('/login');
      return;
    }
    handlePayment();
  };

  return (
    <div className="checkout-container">
      <h2>Checkout</h2>
      <div className="checkout-content">
        <form onSubmit={handleSubmit} className="shipping-form">
          <h3>Shipping Address</h3>
          <input type="text" placeholder="Full Name" required value={address.fullName} onChange={(e) => setAddress({...address, fullName: e.target.value})} />
          <input type="text" placeholder="Street" required value={address.street} onChange={(e) => setAddress({...address, street: e.target.value})} />
          <input type="text" placeholder="City" required value={address.city} onChange={(e) => setAddress({...address, city: e.target.value})} />
          <input type="text" placeholder="Postal Code" required value={address.postalCode} onChange={(e) => setAddress({...address, postalCode: e.target.value})} />
          <input type="text" placeholder="Country" required value={address.country} onChange={(e) => setAddress({...address, country: e.target.value})} />
          <div className="checkout-summary">
            <h4>Total to Pay: ₹{totalPrice.toFixed(2)}</h4>
            <button type="submit" className="btn">Pay Now</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Checkout;



// import React, { useState, useContext } from 'react';
// import { useSelector, useDispatch } from 'react-redux';
// import { useNavigate } from 'react-router-dom';
// import { AuthContext } from '../context/AuthContext';
// import { clearCart } from '../redux/cartSlice';

// const Checkout = () => {
//   const { user } = useContext(AuthContext);
//   const cartItems = useSelector((state) => state.cart.cartItems);
//   const dispatch = useDispatch();
//   const navigate = useNavigate();

//   const [address, setAddress] = useState({
//     fullName: '',
//     street: '',
//     city: '',
//     postalCode: '',
//     country: ''
//   });

//   const totalPrice = cartItems.reduce(
//     (acc, item) => acc + item.price * item.qty,
//     0
//   );

//   // -------------------------
//   // BYPASS PAYMENT (IMPORTANT)
//   // -------------------------
//   const bypassPayment = async () => {
//     try {
//       const res = await fetch('/api/orders', {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//           Authorization: `Bearer ${user.token}`
//         },
//         body: JSON.stringify({
//           items: cartItems,
//           totalAmount: totalPrice,
//           address,
//           paymentMethod: 'BYPASS',
//           paymentStatus: 'Success',
//           paymentId: 'bypass_' + Date.now()
//         })
//       });

//       const data = await res.json();

//       if (res.ok) {
//         dispatch(clearCart());
//         navigate('/ordersuccess');
//       } else {
//         alert(data.message || 'Order failed in bypass mode');
//       }
//     } catch (err) {
//       console.error(err);
//       alert('Bypass error');
//     }
//   };

//   // -------------------------
//   // RAZORPAY FLOW
//   // -------------------------
//   const handlePayment = async () => {
//     try {
//       const res = await fetch('/api/payment/order', {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ amount: totalPrice })
//       });

//       const data = await res.json();

//       // fallback if Razorpay not configured
//       if (!res.ok) {
//         const ok = window.confirm(
//           'Razorpay not configured. Use Student Bypass Mode?'
//         );
//         if (ok) return bypassPayment();
//         return;
//       }

//       const options = {
//         key: 'rzp_test_dummykey123',
//         amount: data.amount,
//         currency: data.currency,
//         name: 'ShopNest',
//         description: 'Order Payment',
//         order_id: data.id,

//         handler: async function (response) {
//           const verify = await fetch('/api/payment/verify', {
//             method: 'POST',
//             headers: { 'Content-Type': 'application/json' },
//             body: JSON.stringify(response)
//           });

//           if (verify.ok) {
//             const orderRes = await fetch('/api/orders', {
//               method: 'POST',
//               headers: {
//                 'Content-Type': 'application/json',
//                 Authorization: `Bearer ${user.token}`
//               },
//               body: JSON.stringify({
//                 items: cartItems,
//                 totalAmount: totalPrice,
//                 address,
//                 paymentMethod: 'RAZORPAY',
//                 paymentId: response.razorpay_payment_id
//               })
//             });

//             if (orderRes.ok) {
//               dispatch(clearCart());
//               navigate('/ordersuccess');
//             } else {
//               alert('Order saving failed');
//             }
//           } else {
//             alert('Payment verification failed');
//           }
//         },

//         prefill: {
//           name: address.fullName,
//           email: user?.email,
//           contact: '9999999999'
//         },

//         theme: { color: '#f97316' }
//       };

//       const rzp = new window.Razorpay(options);
//       rzp.open();
//     } catch (err) {
//       console.error(err);
//     }
//   };

//   // -------------------------
//   // FORM SUBMIT
//   // -------------------------
//   const handleSubmit = (e) => {
//     e.preventDefault();

//     if (!user) {
//       alert('Please login first');
//       navigate('/login');
//       return;
//     }

//     handlePayment();
//   };

//   return (
//     <div className="checkout-container">
//       <h2>Checkout</h2>

//       <form onSubmit={handleSubmit} className="shipping-form">
//         <h3>Shipping Address</h3>

//         <input
//           placeholder="Full Name"
//           value={address.fullName}
//           onChange={(e) =>
//             setAddress({ ...address, fullName: e.target.value })
//           }
//           required
//         />

//         <input
//           placeholder="Street"
//           value={address.street}
//           onChange={(e) =>
//             setAddress({ ...address, street: e.target.value })
//           }
//           required
//         />

//         <input
//           placeholder="City"
//           value={address.city}
//           onChange={(e) =>
//             setAddress({ ...address, city: e.target.value })
//           }
//           required
//         />

//         <input
//           placeholder="Postal Code"
//           value={address.postalCode}
//           onChange={(e) =>
//             setAddress({ ...address, postalCode: e.target.value })
//           }
//           required
//         />

//         <input
//           placeholder="Country"
//           value={address.country}
//           onChange={(e) =>
//             setAddress({ ...address, country: e.target.value })
//           }
//           required
//         />

//         <h3>Total: ₹{totalPrice.toFixed(2)}</h3>

//         <button type="submit">Pay Now</button>

//         {/* ✅ THIS WAS MISSING EARLIER */}
//         <button
//           type="button"
//           onClick={bypassPayment}
//           style={{ marginTop: '10px', background: 'gray', color: 'white' }}
//         >
//           Student Bypass Mode
//         </button>
//       </form>
//     </div>
//   );
// };

// export default Checkout;

