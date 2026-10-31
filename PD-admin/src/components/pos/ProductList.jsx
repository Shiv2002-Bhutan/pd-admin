
import React, { useMemo, useState } from 'react'
import { Search, Package, Plus } from 'lucide-react'

const ProductList = ({
    products,
    search,
    setSearch,
    onAddToCart
}) => {
    const categories = [
        'All',
        'Furniture',
        'Mattresses',
        'Clothing',
        'Rubber Wood'
    ]

    const [selectedCategory, setSelectedCategory] = useState('All')

    // Filter products by category and search
    const filteredProducts = useMemo(() => {
        return products.filter((product) => {
            const matchesCategory =
                selectedCategory === 'All' ||
                product.category?.toLowerCase() ===
                    selectedCategory.toLowerCase()

            const matchesSearch =
                product.name
                    ?.toLowerCase()
                    .includes(search.toLowerCase())

            return matchesCategory && matchesSearch
        })
    }, [products, search, selectedCategory])

    // Add product to cart
    const handleAdd = (product) => {
        if (product.stock <= 0) return
        onAddToCart(product)
    }

    return (
        <div>

            {/* SEARCH */}
            <div className="
                relative
                w-full
                sm:max-w-md
                mb-4
            ">
                <Search
                    size={17}
                    strokeWidth={1.5}
                    className="
                        absolute
                        left-3
                        top-1/2
                        -translate-y-1/2
                        text-gray-400
                    "
                />

                <input
                    type="text"
                    value={search}
                    onChange={(event) =>
                        setSearch(event.target.value)
                    }
                    placeholder="Search products..."
                    className="
                        w-full
                        border
                        border-gray-300
                        pl-10
                        pr-4
                        py-2.5
                        text-sm
                        outline-none
                        focus:border-black
                    "
                />
            </div>

            {/* CATEGORY FILTER */}
            <div className="
                flex
                flex-wrap
                gap-2
                mb-6
            ">
                {categories.map((category) => (
                    <button
                        key={category}
                        type="button"
                        onClick={() =>
                            setSelectedCategory(category)
                        }
                        className={
                            selectedCategory === category
                                ? `
                                    px-4
                                    py-2
                                    text-xs
                                    border
                                    border-black
                                    bg-black
                                    text-white
                                    transition
                                `
                                : `
                                    px-4
                                    py-2
                                    text-xs
                                    border
                                    border-gray-300
                                    text-gray-600
                                    hover:border-black
                                    hover:text-black
                                    transition
                                `
                        }
                    >
                        {category}
                    </button>
                ))}
            </div>

            {/* PRODUCT LIST */}
            <div className="
                border
                border-gray-200
            ">
                {filteredProducts.map((product) => {
                    const outOfStock = product.stock <= 0

                    return (
                        <div
                            key={product.id ?? product._id}
                            role="button"
                            tabIndex={outOfStock ? -1 : 0}
                            aria-disabled={outOfStock}
                            onClick={() => handleAdd(product)}
                            onKeyDown={(event) => {
                                if (
                                    !outOfStock &&
                                    (event.key === 'Enter' ||
                                        event.key === ' ')
                                ) {
                                    event.preventDefault()
                                    handleAdd(product)
                                }
                            }}
                            className={`
                                flex
                                items-center
                                justify-between
                                gap-4
                                px-5
                                py-4
                                border-b
                                border-gray-100
                                last:border-b-0
                                bg-white
                                ${outOfStock
                                    ? 'cursor-not-allowed'
                                    : 'cursor-pointer'
                                }
                            `}
                        >

                            {/* PRODUCT DETAILS */}
                            <div className="
                                flex
                                items-center
                                gap-4
                                min-w-0
                            ">
                                <div className="
                                    w-11
                                    h-11
                                    flex-shrink-0
                                    border
                                    border-gray-200
                                    bg-gray-50
                                    flex
                                    items-center
                                    justify-center
                                ">
                                    <Package
                                        size={18}
                                        strokeWidth={1}
                                        className="text-gray-400"
                                    />
                                </div>

                                <div className="min-w-0">
                                    <p className={`
                                        text-sm
                                        truncate
                                        ${outOfStock
                                            ? 'text-gray-400'
                                            : 'text-gray-900'
                                        }
                                    `}>
                                        {product.name}
                                    </p>

                                    <p className="text-xs text-gray-500 mt-1">
                                        Nu. {product.price.toLocaleString()}
                                        {' · '}
                                        {outOfStock
                                            ? 'Out of stock'
                                            : `${product.stock} in stock`
                                        }
                                    </p>

                                    {product.category && (
                                        <p className="
                                            text-xs
                                            text-gray-400
                                            mt-1
                                        ">
                                            {product.category}
                                        </p>
                                    )}
                                </div>
                            </div>

                            {/* ADD BUTTON */}
                            <button
                                type="button"
                                disabled={outOfStock}
                                onClick={(event) => {
                                    event.stopPropagation()
                                    handleAdd(product)
                                }}
                                className={`
                                    flex
                                    flex-shrink-0
                                    items-center
                                    gap-1.5
                                    px-3
                                    py-2
                                    text-xs
                                    border
                                    transition-colors
                                    duration-150
                                    ${
                                        outOfStock
                                            ? `
                                                border-gray-200
                                                bg-gray-100
                                                text-gray-300
                                                cursor-not-allowed
                                            `
                                            : `
                                                border-gray-300
                                                bg-white
                                                text-gray-600
                                                hover:border-black
                                                hover:text-black
                                                active:bg-black
                                                active:text-white
                                                active:border-black
                                            `
                                    }
                                `}
                            >
                                <Plus
                                    size={13}
                                    strokeWidth={1.5}
                                />
                                Add
                            </button>

                        </div>
                    )
                })}

                {/* NO PRODUCTS */}
                {filteredProducts.length === 0 && (
                    <div className="py-16 text-center">
                        <Package
                            size={26}
                            strokeWidth={1}
                            className="mx-auto text-gray-400"
                        />

                        <p className="
                            text-sm
                            text-gray-500
                            mt-3
                        ">
                            No products found.
                        </p>
                    </div>
                )}
            </div>
        </div>
    )
}

export default ProductList
