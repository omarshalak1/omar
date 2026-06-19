// ===== SUPABASE CONFIGURATION =====
const SUPABASE_URL = 'https://ydjuatvywfjfcrycwsdu.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlkanVhdHZ5d2ZqZmNyeWN3c2R1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODEwMzQxNTYsImV4cCI6MjA5NjYxMDE1Nn0.iaEuRQ28YsqBXM8GfApUFkJFhyn_Oj-hIUjnrxdCx6k';

// ===== SUPABASE API =====
const supabase = {
    
    async getProducts() {
        try {
            const response = await fetch(`${SUPABASE_URL}/rest/v1/products?order=id`, {
                headers: {
                    'apikey': SUPABASE_KEY,
                    'Authorization': 'Bearer ' + SUPABASE_KEY
                }
            });
            if (!response.ok) return [];
            const data = await response.json();
            return data.map(p => ({
                id: p.id,
                name: p.name,
                nameAr: p.name_ar,
                price: p.price,
                category: p.category,
                desc: p.desc_short,
                fullDesc: p.desc_full,
                imageColor: p.image_color,
                inStock: p.in_stock !== false,
                stockQuantity: p.stock_quantity || 0,
                ingredient: p.ingredient || '',
                deliveryFee: p.delivery_fee || 0
            }));
        } catch (e) {
            console.error('Error fetching products:', e);
            return [];
        }
    },

    async addProduct(product) {
        try {
            await fetch(`${SUPABASE_URL}/rest/v1/products`, {
                method: 'POST',
                headers: {
                    'apikey': SUPABASE_KEY,
                    'Authorization': 'Bearer ' + SUPABASE_KEY,
                    'Content-Type': 'application/json',
                    'Prefer': 'return=minimal'
                },
                body: JSON.stringify({
                    name: product.name,
                    name_ar: product.nameAr,
                    price: product.price,
                    category: product.category,
                    desc_short: product.desc,
                    desc_full: product.fullDesc || '',
                    image_color: product.imageColor,
                    in_stock: product.inStock !== false,
                    stock_quantity: product.stockQuantity || 10,
                    ingredient: product.ingredient || '',
                    delivery_fee: product.deliveryFee || 0
                })
            });
        } catch (e) {
            console.error('Error adding product:', e);
        }
    },

    async updateProduct(id, product) {
        try {
            await fetch(`${SUPABASE_URL}/rest/v1/products?id=eq.${id}`, {
                method: 'PATCH',
                headers: {
                    'apikey': SUPABASE_KEY,
                    'Authorization': 'Bearer ' + SUPABASE_KEY,
                    'Content-Type': 'application/json',
                    'Prefer': 'return=minimal'
                },
                body: JSON.stringify({
                    name: product.name,
                    name_ar: product.nameAr,
                    price: product.price,
                    category: product.category,
                    desc_short: product.desc,
                    desc_full: product.fullDesc || '',
                    image_color: product.imageColor,
                    in_stock: product.inStock !== false,
                    stock_quantity: product.stockQuantity || 0,
                    ingredient: product.ingredient || '',
                    delivery_fee: product.deliveryFee || 0
                })
            });
        } catch (e) {
            console.error('Error updating product:', e);
        }
    },

    async deleteProduct(id) {
        try {
            await fetch(`${SUPABASE_URL}/rest/v1/products?id=eq.${id}`, {
                method: 'DELETE',
                headers: {
                    'apikey': SUPABASE_KEY,
                    'Authorization': 'Bearer ' + SUPABASE_KEY
                }
            });
        } catch (e) {
            console.error('Error deleting product:', e);
        }
    },

    async getOrders() {
        try {
            const response = await fetch(`${SUPABASE_URL}/rest/v1/orders?order=created_at.desc`, {
                headers: {
                    'apikey': SUPABASE_KEY,
                    'Authorization': 'Bearer ' + SUPABASE_KEY
                }
            });
            if (!response.ok) return [];
            const data = await response.json();
            return data.map(o => ({
                id: o.id,
                date: o.date,
                customer: {
                    name: o.customer_name,
                    phone: o.customer_phone,
                    governorate: o.governorate,
                    address: o.address
                },
                items: typeof o.items === 'string' ? JSON.parse(o.items) : o.items,
                total: o.total,
                notes: o.notes,
                status: o.status
            }));
        } catch (e) {
            console.error('Error fetching orders:', e);
            return [];
        }
    },

    async addOrder(order) {
        try {
            await fetch(`${SUPABASE_URL}/rest/v1/orders`, {
                method: 'POST',
                headers: {
                    'apikey': SUPABASE_KEY,
                    'Authorization': 'Bearer ' + SUPABASE_KEY,
                    'Content-Type': 'application/json',
                    'Prefer': 'return=minimal'
                },
                body: JSON.stringify({
                    id: order.id,
                    date: order.date,
                    customer_name: order.customer.name,
                    customer_phone: order.customer.phone,
                    governorate: order.customer.governorate,
                    address: order.customer.address,
                    items: order.items,
                    total: order.total,
                    notes: order.notes || '',
                    status: order.status
                })
            });
        } catch (e) {
            console.error('Error adding order:', e);
        }
    },

    async updateOrderStatus(id, status) {
        try {
            await fetch(`${SUPABASE_URL}/rest/v1/orders?id=eq.${id}`, {
                method: 'PATCH',
                headers: {
                    'apikey': SUPABASE_KEY,
                    'Authorization': 'Bearer ' + SUPABASE_KEY,
                    'Content-Type': 'application/json',
                    'Prefer': 'return=minimal'
                },
                body: JSON.stringify({ status: status })
            });
        } catch (e) {
            console.error('Error updating order:', e);
        }
    },

    async deleteAllOrders() {
        try {
            await fetch(`${SUPABASE_URL}/rest/v1/orders?id=gt.0`, {
                method: 'DELETE',
                headers: {
                    'apikey': SUPABASE_KEY,
                    'Authorization': 'Bearer ' + SUPABASE_KEY
                }
            });
        } catch (e) {
            console.error('Error deleting orders:', e);
        }
    }
};
