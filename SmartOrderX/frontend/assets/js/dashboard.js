const dashboard = {
    selectedRefDate: new Date().toISOString().split('T')[0],

    async loadOrders() {
        const token = auth.getToken();
        const res = await fetch(`${API_URL}/orders`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!res.ok) return;
        const orders = await res.json();
        this.renderOrders(orders);
    },

    renderOrders(orders) {
        const container = document.getElementById('orderGrid');
        container.innerHTML = orders.length ? '' : '<p class="text-dim">No orders found. Create one via chat!</p>';

        const refDateObj = new Date(this.selectedRefDate);
        refDateObj.setHours(0, 0, 0, 0);

        orders.forEach(order => {
            const card = document.createElement('div');
            card.className = 'order-card glass';
            
            // Check logic: Only 'Accepted' orders within 30 days preceding refDate
            const orderDateObj = new Date(order.created_at);
            orderDateObj.setHours(0, 0, 0, 0);
            
            const diffDays = (refDateObj - orderDateObj) / (1000 * 60 * 60 * 24);
            const canCancel = order.status === 'Accepted' && diffDays >= 0 && diffDays <= 30;

            const latestNote = order.quality_notes?.length 
                ? order.quality_notes[order.quality_notes.length - 1].note 
                : null;

            card.innerHTML = `
                <div style="display:flex; justify-content:space-between; align-items:start">
                    <h3 style="color:var(--primary)">${order.order_number} - ${order.part_name}</h3>
                    <span class="status-badge status-${order.status.toLowerCase().replace(' ', '-')}">${order.status}</span>
                </div>
                <div class="order-meta">
                    <p><strong>Material:</strong> ${order.material || 'N/A'}</p>
                    <p><strong>Quantity:</strong> ${order.quantity || 'N/A'}</p>
                    <p><strong>Deadline:</strong> ${order.deadline || 'N/A'}</p>
                </div>
                ${latestNote ? `<div class="quality-note"><strong>Latest Note:</strong> ${latestNote}</div>` : ''}
                <div style="margin-top: 1rem; display: flex; justify-content: flex-end">
                    <button 
                        class="cancel-btn" 
                        onclick="dashboard.cancelOrder('${order.id}')"
                        ${!canCancel ? 'disabled style="opacity: 0.3; cursor: not-allowed"' : ''}
                    >
                        ${order.status === 'Cancelled' ? 'Cancelled' : 'Cancel Order'}
                    </button>
                </div>
            `;
            container.appendChild(card);
        });
    },

    async cancelOrder(orderId) {
        if (!confirm('Are you sure you want to cancel this order?')) return;
        
        try {
            const res = await fetch(`${API_URL}/orders/${orderId}/cancel?ref_date=${this.selectedRefDate}`, {
                method: 'DELETE'
            });
            if (res.ok) {
                this.loadOrders();
            } else {
                const errData = await res.json();
                alert(errData.detail || 'Failed to cancel order');
            }
        } catch (err) {
            alert('Error connecting to server');
        }
    }
};

// Initialize date picker and listeners
document.addEventListener('DOMContentLoaded', () => {
    const dateInput = document.getElementById('refDate');
    if (dateInput) {
        dateInput.value = dashboard.selectedRefDate;
        dateInput.onchange = (e) => {
            dashboard.selectedRefDate = e.target.value;
            dashboard.loadOrders();
        };
    }
});

// Auto-refresh every 10 seconds
if (window.location.pathname.includes('dashboard.html')) {
    setInterval(() => dashboard.loadOrders(), 10000);
}
