
import React, { useState, useEffect } from 'react'
import { X, Upload } from 'lucide-react'

import {
    updateItem,
    deleteItem,
    getCategories,
    uploadImage
} from '../services/api'

const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')

const inputClass =
    'w-full border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-black'

const labelClass = 'block text-sm text-gray-700 mb-2'

/*
 * Accepts both prop names:
 *   <EditItem onItemUpdated={...} />
 *   <EditItem onUpdate={...} />
 */
const EditItem = ({ item, onClose, onItemUpdated, onUpdate }) => {

    const [categories, setCategories] = useState([])
    const [categoriesError, setCategoriesError] = useState('')

    const [form, setForm] = useState({
        name: item.name || '',
        categoryId: item.category_id ?? '',
        subCategory: item.sub_category || '',
        brand: item.brand || '',
        price: item.price ?? '',
        lowStockThreshold: item.low_stock_threshold ?? ''
    })

    // Image
    const [imageUrl, setImageUrl] = useState(item.image_url || '')
    const [uploadingImage, setUploadingImage] = useState(false)
    const [imageError, setImageError] = useState('')

    // Form state
    const [error, setError] = useState('')
    const [submitting, setSubmitting] = useState(false)

    // Delete state
    const [confirmingDelete, setConfirmingDelete] = useState(false)
    const [deleting, setDeleting] = useState(false)

    // Full URL for image preview
    const previewSrc = imageUrl ? `${API_URL}${imageUrl}` : ''

    useEffect(() => {

        let cancelled = false

        const fetchCategories = async () => {

            try {

                const data = await getCategories()

                if (!cancelled) setCategories(data)

            } catch (err) {

                console.error(err)

                if (!cancelled) {
                    setCategoriesError('Could not load categories.')
                }
            }
        }

        fetchCategories()

        return () => {
            cancelled = true
        }

    }, [])

    const handleChange = (e) => {

        const { name, value } = e.target

        setForm((prev) => ({
            ...prev,
            [name]: value
        }))
    }

    // Upload image
    const handleImage = async (e) => {

        const file = e.target.files?.[0]

        if (!file) return

        setImageError('')
        setUploadingImage(true)

        try {

            const data = await uploadImage(file)

            setImageUrl(data.url)

        } catch (err) {

            console.error(err)

            setImageError(err.message || 'Failed to upload image.')

        } finally {

            setUploadingImage(false)

            // Allow re-selecting the same file
            e.target.value = ''
        }
    }

    // Save item changes
    const handleSubmit = async (e) => {

        e.preventDefault()

        if (submitting || deleting) return

        setError('')

        if (
            !form.name.trim() ||
            form.categoryId === '' ||
            form.price === ''
        ) {
            setError('Please fill in all required fields.')
            return
        }

        setSubmitting(true)

        try {

            await updateItem(item.id, {
                name: form.name.trim(),
                categoryId: Number(form.categoryId),
                subCategory: form.subCategory.trim(),
                brand: form.brand.trim(),
                price: Number(form.price),
                stock: item.stock,
                lowStockThreshold: Number(form.lowStockThreshold || 0),
                imageUrl
            })

        } catch (err) {

            console.error(err)

            setError(err.message || 'Failed to update item.')
            setSubmitting(false)

            return
        }

        setSubmitting(false)

        // Notify parent to refresh list and close modal
        const notifyParent = onItemUpdated || onUpdate

        if (typeof notifyParent === 'function') {
            notifyParent()
        } else {
            onClose?.()
        }
    }

    // Delete item
    const handleDelete = async () => {

        if (deleting || submitting) return

        setError('')
        setDeleting(true)

        try {

            await deleteItem(item.id)

        } catch (err) {

            console.error(err)

            setError(err.message || 'Failed to delete item.')
            setDeleting(false)

            // Keep confirmation visible so the user can retry or cancel
            return
        }

        // Deletion succeeded
        setDeleting(false)

        const notifyParent = onItemUpdated || onUpdate

        if (typeof notifyParent === 'function') {
            notifyParent()
        } else {
            onClose?.()
        }
    }

    return (

        <div className='fixed inset-0 z-[100] bg-black/30 flex items-center justify-center p-4'>

            <div className='bg-white w-full max-w-xl max-h-[90vh] overflow-y-auto border border-gray-200'>

                {/* Header */}
                <div className='px-5 sm:px-7 py-5 border-b border-gray-200 flex items-center justify-between'>

                    <div>

                        <div className='flex items-center gap-2'>

                            <p className='text-xs text-gray-500'>
                                ITEMS
                            </p>

                            <span className='w-6 h-[1px] bg-gray-400' />

                        </div>

                        <h2 className='text-xl font-medium mt-1'>
                            Edit Item
                        </h2>

                    </div>

                    <button
                        type='button'
                        onClick={onClose}
                        disabled={deleting}
                        className='text-gray-500 hover:text-black transition disabled:opacity-50'
                    >
                        <X size={19} strokeWidth={1.5} />
                    </button>

                </div>

                {/* Form */}
                <form
                    onSubmit={handleSubmit}
                    className='px-5 sm:px-7 py-6'
                >

                    {/* Image */}
                    <div className='mb-6'>

                        <p className='text-sm text-gray-700 mb-3'>
                            Product Image
                        </p>

                        <label className='w-28 h-28 border border-dashed border-gray-300 flex flex-col items-center justify-center cursor-pointer hover:border-black transition overflow-hidden bg-gray-50'>

                            {uploadingImage ? (

                                <span className='text-[10px] text-gray-500'>
                                    Uploading...
                                </span>

                            ) : previewSrc ? (

                                <img
                                    src={previewSrc}
                                    alt={form.name}
                                    className='w-full h-full object-cover'
                                />

                            ) : (

                                <>
                                    <Upload
                                        size={20}
                                        strokeWidth={1.5}
                                        className='text-gray-400'
                                    />

                                    <span className='text-[10px] text-gray-500 mt-2'>
                                        Upload
                                    </span>
                                </>

                            )}

                            <input
                                type='file'
                                accept='image/*'
                                onChange={handleImage}
                                className='hidden'
                                disabled={uploadingImage || deleting}
                            />

                        </label>

                        {imageError && (
                            <p className='text-xs text-black mt-2'>
                                {imageError}
                            </p>
                        )}

                    </div>

                    {/* Product Name */}
                    <div className='mb-5'>

                        <label className={labelClass}>
                            Product Name
                        </label>

                        <input
                            type='text'
                            name='name'
                            value={form.name}
                            onChange={handleChange}
                            className={inputClass}
                            disabled={deleting}
                        />

                    </div>

                    {/* Category + Subcategory */}
                    <div className='grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5'>

                        <div>

                            <label className={labelClass}>
                                Category
                            </label>

                            <select
                                name='categoryId'
                                value={form.categoryId}
                                onChange={handleChange}
                                className={`${inputClass} bg-white`}
                                disabled={deleting}
                            >

                                <option value=''>
                                    Select category
                                </option>

                                {categories.map((category) => (

                                    <option
                                        key={category.id}
                                        value={category.id}
                                    >
                                        {category.name}
                                    </option>

                                ))}

                            </select>

                            {categoriesError && (
                                <p className='text-xs text-black mt-2'>
                                    {categoriesError}
                                </p>
                            )}

                        </div>

                        <div>

                            <label className={labelClass}>
                                Subcategory
                            </label>

                            <input
                                type='text'
                                name='subCategory'
                                value={form.subCategory}
                                onChange={handleChange}
                                placeholder='e.g. Sofa'
                                className={inputClass}
                                disabled={deleting}
                            />

                        </div>

                    </div>

                    {/* Brand */}
                    <div className='mb-5'>

                        <label className={labelClass}>
                            Brand
                        </label>

                        <input
                            type='text'
                            name='brand'
                            value={form.brand}
                            onChange={handleChange}
                            className={inputClass}
                            disabled={deleting}
                        />

                    </div>

                    {/* Price + Stock Threshold */}
                    <div className='grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6'>

                        <div>

                            <label className={labelClass}>
                                Selling Price
                            </label>

                            <input
                                type='number'
                                name='price'
                                min='0'
                                value={form.price}
                                onChange={handleChange}
                                className={inputClass}
                                disabled={deleting}
                            />

                        </div>

                        <div>

                            <label className={labelClass}>
                                Low Stock Threshold
                            </label>

                            <input
                                type='number'
                                name='lowStockThreshold'
                                min='0'
                                value={form.lowStockThreshold}
                                onChange={handleChange}
                                className={inputClass}
                                disabled={deleting}
                            />

                        </div>

                    </div>

                    {/* Current Stock */}
                    <div className='border-t border-gray-100 pt-4 mb-6'>

                        <p className='text-xs text-gray-500'>
                            CURRENT STOCK
                        </p>

                        <p className='text-sm text-gray-800 mt-1'>
                            {item.stock} units
                        </p>

                        <p className='text-xs text-gray-400 mt-1'>
                            Stock is managed separately.
                        </p>

                    </div>

                    {/* Error Message */}
                    {error && (
                        <p className='text-xs text-red-600 mb-4'>
                            {error}
                        </p>
                    )}

                    {/* Delete Confirmation */}
                    {confirmingDelete && (

                        <div className='border border-red-200 bg-red-50 p-4 mb-5'>

                            <p className='text-sm font-medium text-gray-900'>
                                Confirm Delete
                            </p>

                            <p className='text-xs text-gray-600 mt-1'>
                                Are you sure you want to delete "{item.name}"?
                                This action cannot be undone.
                            </p>

                            <div className='flex gap-3 mt-4'>

                                <button
                                    type='button'
                                    onClick={handleDelete}
                                    disabled={deleting || submitting || uploadingImage}
                                    className='bg-red-600 text-white px-4 py-2 text-sm hover:bg-red-700 transition disabled:opacity-50'
                                >
                                    {deleting ? 'Deleting...' : 'Confirm Delete'}
                                </button>

                                <button
                                    type='button'
                                    onClick={() => {
                                        setConfirmingDelete(false)
                                        setError('')
                                    }}
                                    disabled={deleting}
                                    className='border border-gray-300 text-gray-700 px-4 py-2 text-sm hover:border-black transition disabled:opacity-50'
                                >
                                    Cancel
                                </button>

                            </div>

                        </div>

                    )}

                    {/* Actions */}
                    <div className='flex flex-col-reverse sm:flex-row justify-between gap-3 border-t border-gray-100 pt-5'>

                        {/* Delete Button */}
                        <button
                            type='button'
                            onClick={() => {
                                setConfirmingDelete(true)
                                setError('')
                            }}
                            disabled={deleting || submitting || uploadingImage || confirmingDelete}
                            className='border border-red-300 text-red-600 px-5 py-2.5 text-sm hover:bg-red-50 transition disabled:opacity-50'
                        >
                            Delete Item
                        </button>

                        <div className='flex flex-col-reverse sm:flex-row justify-end gap-3'>

                            <button
                                type='button'
                                onClick={onClose}
                                disabled={deleting}
                                className='border border-gray-300 text-gray-600 px-5 py-2.5 text-sm hover:border-black hover:text-black transition disabled:opacity-50'
                            >
                                Cancel
                            </button>

                            <button
                                type='submit'
                                disabled={submitting || uploadingImage || deleting}
                                className='bg-black text-white px-5 py-2.5 text-sm hover:bg-gray-800 transition disabled:opacity-50'
                            >
                                {submitting ? 'Saving...' : 'Save Changes'}
                            </button>

                        </div>

                    </div>

                </form>

            </div>

        </div>
    )
}

export default EditItem
