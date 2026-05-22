import React, { useState, useEffect } from 'react';
import { X, CheckCircle2, Loader2 } from 'lucide-react';
import api from '../api';
import './PaymentModal.css';

const PaymentModal = ({ isOpen, onClose, originalAmount, discountPercentage, onSuccess }) => {
    const [isProcessing, setIsProcessing] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    // Reset state when opened
    useEffect(() => {
        if (isOpen) {
            setIsProcessing(false);
            setIsSuccess(false);
        }
    }, [isOpen]);

    if (!isOpen) return null;

    const handlePay = async (e) => {
        e.preventDefault();
        setIsProcessing(true);
        
        try {
            const finalAmount = Math.max(0, originalAmount - (originalAmount * (discountPercentage || 0)) / 100);
            
            // If total is 0, skip razorpay
            if (finalAmount <= 0) {
               setIsProcessing(false);
               setIsSuccess(true);
               setTimeout(() => {
                   onSuccess({ amount: finalAmount, orderId: "FREE_TKT_" + Date.now(), method: "100% Discount" });
               }, 1000);
               return;
            }

            const order = await api.createPaymentOrder(finalAmount);

            const options = {
                key: order.key_id,
                amount: order.amount,
                currency: order.currency,
                name: "Event X",
                description: "Event Ticket Booking",
                order_id: order.order_id,
                theme: {
                    color: "#051622"
                },
                handler: async function (response) {
                    try {
                        const verified = await api.verifyPayment({
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_signature: response.razorpay_signature
                        });
                        
                        if (verified.success) {
                            setIsProcessing(false);
                            setIsSuccess(true);
                            setTimeout(() => {
                                onSuccess({ 
                                    amount: finalAmount, 
                                    orderId: response.razorpay_payment_id, 
                                    method: "Online (Razorpay)" 
                                });
                            }, 1000);
                        } else {
                            alert("Payment verification failed");
                            setIsProcessing(false);
                        }
                    } catch (err) {
                        alert(err.message || 'Payment verification failed');
                        setIsProcessing(false);
                    }
                },
                modal: {
                    ondismiss: function() {
                        setIsProcessing(false);
                    }
                }
            };
            
            const rzp = new window.Razorpay(options);
            rzp.on('payment.failed', function (response){
                    alert(response.error.description);
                    setIsProcessing(false);
            });
            rzp.open();
            
        } catch (error) {
            alert(error.message || 'Failed to initiate payment');
            setIsProcessing(false);
        }
    };

    return (
        <div className="payment-modal-overlay" onClick={onClose}>
            <div className="payment-modal-content" onClick={(e) => e.stopPropagation()}>
                {/* Header */}
                <div className="payment-modal-header">
                    <h2 className="payment-modal-title">// SECURE CHECKOUT</h2>
                    <button className="payment-modal-close" onClick={onClose}>
                        <X size={24} />
                    </button>
                </div>

                {isSuccess ? (
                    <div className="payment-success-view">
                        <CheckCircle2 size={64} className="success-icon animate-bounce" />
                        <h3>PAYMENT SUCCESSFUL!</h3>
                        <p>Diverting to confirmation...</p>
                    </div>
                ) : (
                    <>
                        {/* Order Summary */}
                        <div className="payment-summary">
                            <div className="summary-row">
                                <span className="summary-label">Original Amount</span>
                                <span className="summary-amount">₹{(originalAmount || 0).toLocaleString('en-IN')}</span>
                            </div>

                            {discountPercentage > 0 && (
                                <div className="summary-row">
                                    <span className="summary-label">Discount ({discountPercentage}% OFF)</span>
                                    <span className="summary-discount">-₹{((originalAmount * discountPercentage) / 100).toLocaleString('en-IN')}</span>
                                </div>
                            )}

                            <div className="summary-row total">
                                <span className="summary-label">Total to Pay</span>
                                <span className="summary-amount">
                                    ₹{Math.max(0, (originalAmount || 0) - ((originalAmount || 0) * (discountPercentage || 0)) / 100).toLocaleString('en-IN')}
                                </span>
                            </div>
                        </div>

                        {/* Payment Button Wrapper */}
                        <form className="payment-form" onSubmit={handlePay}>

                            <button
                                type="submit"
                                className="payment-submit-btn"
                                disabled={isProcessing}
                            >
                                {isProcessing ? (
                                    <>
                                        <Loader2 className="spinner" size={20} /> PROCESSING...
                                    </>
                                ) : (
                                    `PAY ₹${Math.max(0, originalAmount - (originalAmount * (discountPercentage || 0)) / 100).toLocaleString('en-IN')} NOW`
                                )}
                            </button>
                            <div className="secure-badge mt-3 text-center w-full block">
                                <span className="text-xs font-mono font-bold color-gray-600">🔒 256-BIT SSL ENCRYPTION</span>
                            </div>
                        </form>
                    </>
                )}
            </div>
        </div>
    );
};

export default PaymentModal;
