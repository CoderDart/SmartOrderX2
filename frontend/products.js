// Products Page Functionality

document.addEventListener('DOMContentLoaded', function() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const productCards = document.querySelectorAll('.product-card');
    const searchInput = document.getElementById('search-input');
    const noProductsMessage = document.getElementById('no-products');
    let currentFilter = 'all';
    let currentSearch = '';

    // Filter Button Click Handler
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Remove active class from all buttons
            filterButtons.forEach(btn => btn.classList.remove('active'));
            // Add active class to clicked button
            this.classList.add('active');
            // Update current filter
            currentFilter = this.dataset.filter;
            // Apply filter
            applyFilters();
        });
    });

    // Search Input Handler
    searchInput.addEventListener('input', function() {
        currentSearch = this.value.toLowerCase();
        applyFilters();
    });

    // Apply Filters Function
    function applyFilters() {
        let visibleCount = 0;

        productCards.forEach(card => {
            const category = card.dataset.category;
            const sku = card.dataset.sku.toLowerCase();
            const name = card.dataset.name.toLowerCase();

            // Check category filter
            const categoryMatch = currentFilter === 'all' || category === currentFilter;

            // Check search filter
            const searchMatch = currentSearch === '' || 
                                sku.includes(currentSearch) || 
                                name.includes(currentSearch);

            // Show or hide card
            if (categoryMatch && searchMatch) {
                card.style.display = '';
                visibleCount++;
            } else {
                card.style.display = 'none';
            }
        });

        // Show/hide no products message
        if (visibleCount === 0) {
            noProductsMessage.style.display = 'block';
        } else {
            noProductsMessage.style.display = 'none';
        }
    }

    // Footer filter links
    const footerFilterLinks = document.querySelectorAll('.footer-links a[data-filter]');
    footerFilterLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const filterValue = this.dataset.filter;
            
            // Find corresponding button and click it
            const button = Array.from(filterButtons).find(btn => btn.dataset.filter === filterValue);
            if (button) {
                button.click();
                // Scroll to top
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        });
    });

    // Product card click handler (for future functionality like modal or detail page)
    productCards.forEach(card => {
        card.addEventListener('click', function() {
            const sku = this.dataset.sku;
            const name = this.dataset.name;
            console.log('Product clicked:', { sku, name });
            // You can add logic here to show product details or navigate to a detail page
        });
    });
});
