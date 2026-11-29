'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Plus, 
  Trash2, 
  Save, 
  ArrowLeft, 
  Sparkles, 
  Image as ImageIcon, 
  Calendar, 
  MapPin, 
  Hotel, 
  Utensils, 
  Car,
  CheckCircle2,
  X,
  AlertCircle,
  AlertTriangle
} from 'lucide-react';
import { TravelPackage, ItineraryDay, TripType, TravelCategory } from '@/types/travel';

interface PackageFormProps {
  initialData?: TravelPackage | null;
  isEdit?: boolean;
}

export default function PackageForm({ initialData, isEdit = false }: PackageFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ [key: string]: string }>({});

  // Form State
  const [formData, setFormData] = useState({
    title: initialData?.title || '',
    slug: initialData?.slug || '',
    subtitle: initialData?.subtitle || '',
    category: (initialData?.category || 'international') as TravelCategory,
    subcategory: initialData?.subcategory || 'Middle East',
    destination: initialData?.destination || '',
    durationNights: initialData?.durationNights || 5,
    durationDays: initialData?.durationDays || 6,
    tripType: (initialData?.tripType || 'Customized') as TripType,
    basePrice: initialData?.basePrice || 50000,
    discountedPrice: initialData?.discountedPrice || 45000,
    hotelRating: initialData?.hotelRating || 4,
    flightsIncluded: initialData?.flightsIncluded || false,
    mealsIncluded: initialData?.mealsIncluded !== undefined ? initialData.mealsIncluded : true,
    transfersIncluded: initialData?.transfersIncluded !== undefined ? initialData.transfersIncluded : true,
    bestTimeToVisit: initialData?.bestTimeToVisit || 'October to April',
    badge: initialData?.badge || 'Bestseller',
    featured: initialData?.featured !== undefined ? initialData.featured : true,
    active: initialData?.active !== undefined ? initialData.active : true,
    heroImage: initialData?.heroImage || 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80',
    galleryText: initialData?.gallery?.join('\n') || '',
    overview: initialData?.overview || '',
    highlightsText: initialData?.highlights?.join('\n') || '',
    inclusionsText: initialData?.inclusions?.join('\n') || '',
    exclusionsText: initialData?.exclusions?.join('\n') || '',
  });

  // Dynamic Day-wise Itinerary
  const [itinerary, setItinerary] = useState<ItineraryDay[]>(
    initialData?.itinerary && initialData.itinerary.length > 0 
      ? initialData.itinerary 
      : [
          {
            dayNumber: 1,
            title: 'Arrival & Welcome Dinner',
            description: 'Arrive at destination airport. Chauffeur pick up and transfer to luxury hotel.',
            meals: 'Dinner',
            hotel: '4-Star / 5-Star City Resort',
            activities: ['Airport Meet & Greet', 'Check-in', 'Welcome Dinner']
          },
          {
            dayNumber: 2,
            title: 'Full Day Sightseeing & Key Landmarks',
            description: 'Explore the iconic monuments, viewpoints, and cultural attractions.',
            meals: 'Breakfast, Dinner',
            hotel: '4-Star / 5-Star City Resort',
            activities: ['Guided Sightseeing', 'Cultural Tour']
          }
        ]
  );

  // Field validation logic
  const validateForm = () => {
    const errs: { [key: string]: string } = {};

    if (!formData.title || !formData.title.trim()) {
      errs.title = 'Package Title is required (e.g. Dubai Extravaganza: Skyline & Desert Luxury)';
    }
    if (!formData.slug || !formData.slug.trim()) {
      errs.slug = 'URL Slug is required (e.g. dubai-extravaganza-luxury)';
    }
    if (!formData.destination || !formData.destination.trim()) {
      errs.destination = 'Destination Name is required (e.g. Dubai, UAE or Kashmir, India)';
    }
    if (!formData.heroImage || !formData.heroImage.trim()) {
      errs.heroImage = 'Cover / Hero Image URL is required';
    }
    if (!formData.basePrice || Number(formData.basePrice) <= 0) {
      errs.basePrice = 'Base Price must be greater than ₹0';
    }
    if (!formData.discountedPrice || Number(formData.discountedPrice) <= 0) {
      errs.discountedPrice = 'Offer Price must be greater than ₹0';
    }
    if (Number(formData.discountedPrice) > Number(formData.basePrice)) {
      errs.discountedPrice = `Offer Price (₹${Number(formData.discountedPrice).toLocaleString('en-IN')}) cannot be higher than Base Price (₹${Number(formData.basePrice).toLocaleString('en-IN')})`;
    }

    setFieldErrors(errs);
    return errs;
  };

  // Real-time field updater (clears error as soon as user types)
  const handleFieldChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors(prev => {
        const copy = { ...prev };
        delete copy[field];
        return copy;
      });
    }
    if (error) setError('');
  };

  // Auto-slug generator
  const handleTitleChange = (val: string) => {
    const autoSlug = !isEdit && (!formData.slug || formData.slug === formData.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, ''))
      ? val.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '')
      : formData.slug;

    setFormData(prev => ({
      ...prev,
      title: val,
      slug: autoSlug
    }));

    if (fieldErrors.title || fieldErrors.slug) {
      setFieldErrors(prev => {
        const copy = { ...prev };
        if (val.trim()) delete copy.title;
        if (autoSlug && autoSlug.trim()) delete copy.slug;
        return copy;
      });
    }
    if (error) setError('');
  };

  // Itinerary handlers
  const handleAddDay = () => {
    const nextDayNum = itinerary.length + 1;
    setItinerary(prev => [
      ...prev,
      {
        dayNumber: nextDayNum,
        title: `Day ${nextDayNum} Excursion`,
        description: 'Explore local sights, enjoy cultural experiences and shopping.',
        meals: 'Breakfast',
        hotel: 'Same Hotel / Luxury Resort',
        activities: ['Sightseeing']
      }
    ]);
  };

  const handleRemoveDay = (index: number) => {
    if (itinerary.length <= 1) return;
    const filtered = itinerary.filter((_, i) => i !== index);
    // Renumber days
    const renumbered = filtered.map((d, i) => ({ ...d, dayNumber: i + 1 }));
    setItinerary(renumbered);
  };

  const handleDayChange = (index: number, field: keyof ItineraryDay, value: any) => {
    setItinerary(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateForm();
    const errorKeys = Object.keys(validationErrors);

    if (errorKeys.length > 0) {
      setError(`Cannot publish package: ${errorKeys.length} required field(s) are missing or incomplete. Please check the red-highlighted fields.`);

      // Smooth scroll to the first invalid field
      const firstKey = errorKeys[0];
      const el = document.getElementById(`field-${firstKey}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.focus();
      }
      return;
    }

    setLoading(true);
    setError('');

    const galleryArray = formData.galleryText
      .split('\n')
      .map(s => s.trim())
      .filter(Boolean);

    const highlightsArray = formData.highlightsText
      .split('\n')
      .map(s => s.trim())
      .filter(Boolean);

    const inclusionsArray = formData.inclusionsText
      .split('\n')
      .map(s => s.trim())
      .filter(Boolean);

    const exclusionsArray = formData.exclusionsText
      .split('\n')
      .map(s => s.trim())
      .filter(Boolean);

    const payload = {
      title: formData.title,
      slug: formData.slug || formData.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      subtitle: formData.subtitle,
      category: formData.category,
      subcategory: formData.subcategory,
      destination: formData.destination,
      durationNights: Number(formData.durationNights),
      durationDays: Number(formData.durationDays),
      tripType: formData.tripType,
      basePrice: Number(formData.basePrice),
      discountedPrice: Number(formData.discountedPrice),
      hotelRating: Number(formData.hotelRating),
      flightsIncluded: Boolean(formData.flightsIncluded),
      mealsIncluded: Boolean(formData.mealsIncluded),
      transfersIncluded: Boolean(formData.transfersIncluded),
      bestTimeToVisit: formData.bestTimeToVisit,
      badge: formData.badge,
      featured: Boolean(formData.featured),
      active: Boolean(formData.active),
      heroImage: formData.heroImage,
      gallery: galleryArray.length > 0 ? galleryArray : [formData.heroImage],
      overview: formData.overview,
      highlights: highlightsArray,
      inclusions: inclusionsArray,
      exclusions: exclusionsArray,
      itinerary: itinerary
    };

    try {
      const url = isEdit && initialData?.id ? `/api/packages/${initialData.id}` : '/api/packages';
      const method = isEdit ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Failed to save package');
      }

      router.refresh();
      router.push('/admin/packages');
    } catch (err: any) {
      setError(err.message || 'Error occurred while saving');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-8 max-w-5xl">
      {/* Prominent Validation Error Alert at Top */}
      {Object.keys(fieldErrors).length > 0 && (
        <div className="p-5 rounded-3xl bg-red-50 border-2 border-red-300 text-red-900 shadow-xl space-y-3 animate-in fade-in zoom-in-95">
          <div className="flex items-center gap-2.5 font-black text-sm text-red-700">
            <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 animate-bounce" />
            <span>Cannot Publish: {Object.keys(fieldErrors).length} Required Field(s) Are Missing!</span>
          </div>
          <p className="text-xs text-red-700 font-medium">
            Please fill in all red-highlighted fields below. Click any button below to jump directly to the missing field:
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            {Object.entries(fieldErrors).map(([key, msg]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  const el = document.getElementById(`field-${key}`);
                  if (el) {
                    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    el.focus();
                  }
                }}
                className="px-3 py-1.5 bg-white hover:bg-red-100 text-red-800 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm border border-red-300"
              >
                <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse"></span>
                <span className="capitalize font-black">{key}:</span>
                <span className="underline">{msg}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {error && Object.keys(fieldErrors).length === 0 && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-600 text-xs font-semibold">
          {error}
        </div>
      )}

      {/* 1. Basic Information */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
        <h2 className="text-lg font-bold font-serif text-navy-950 border-b border-slate-100 pb-3 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-brand-500" />
          <span>Basic Package Information</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center justify-between">
              <span>Package Title *</span>
              {fieldErrors.title && <span className="text-red-600 font-extrabold text-[11px] animate-pulse">● Required field missing</span>}
            </label>
            <input
              id="field-title"
              type="text"
              placeholder="e.g. Dubai Extravaganza: Skyline & Desert Luxury"
              value={formData.title}
              onChange={(e) => handleTitleChange(e.target.value)}
              className={`w-full p-3 rounded-xl text-xs font-semibold focus:outline-none transition-all ${
                fieldErrors.title
                  ? 'bg-red-50/80 border-2 border-red-500 text-red-950 ring-4 ring-red-100 placeholder-red-300'
                  : 'bg-slate-50 border border-slate-200 text-slate-800 focus:ring-2 focus:ring-brand-500/20'
              }`}
            />
            {fieldErrors.title && (
              <p className="mt-1.5 text-[11px] font-bold text-red-600 flex items-center gap-1.5 animate-in fade-in">
                <AlertCircle className="w-3.5 h-3.5 text-red-500 shrink-0" />
                <span>{fieldErrors.title}</span>
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center justify-between">
              <span>URL Slug (Unique) *</span>
              {fieldErrors.slug && <span className="text-red-600 font-extrabold text-[11px] animate-pulse">● Required field missing</span>}
            </label>
            <input
              id="field-slug"
              type="text"
              placeholder="dubai-extravaganza-luxury"
              value={formData.slug}
              onChange={(e) => handleFieldChange('slug', e.target.value)}
              className={`w-full p-3 rounded-xl text-xs font-semibold focus:outline-none transition-all ${
                fieldErrors.slug
                  ? 'bg-red-50/80 border-2 border-red-500 text-red-950 ring-4 ring-red-100 placeholder-red-300'
                  : 'bg-slate-50 border border-slate-200 text-slate-800 focus:ring-2 focus:ring-brand-500/20'
              }`}
            />
            {fieldErrors.slug && (
              <p className="mt-1.5 text-[11px] font-bold text-red-600 flex items-center gap-1.5 animate-in fade-in">
                <AlertCircle className="w-3.5 h-3.5 text-red-500 shrink-0" />
                <span>{fieldErrors.slug}</span>
              </p>
            )}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Subtitle / Tagline</label>
          <input
            id="field-subtitle"
            type="text"
            placeholder="e.g. Burj Khalifa At The Top, Premium 4x4 Desert Safari & Marina Dhow Cruise"
            value={formData.subtitle}
            onChange={(e) => handleFieldChange('subtitle', e.target.value)}
            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
            <select
              id="field-category"
              value={formData.category}
              onChange={(e) => handleFieldChange('category', e.target.value as TravelCategory)}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none"
            >
              <option value="international">International Tours</option>
              <option value="domestic">Domestic Tours</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Subcategory / Region</label>
            <input
              id="field-subcategory"
              type="text"
              placeholder="e.g. Middle East, Southeast Asia, Europe, Kashmir"
              value={formData.subcategory}
              onChange={(e) => handleFieldChange('subcategory', e.target.value)}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center justify-between">
              <span>Destination Name *</span>
              {fieldErrors.destination && <span className="text-red-600 font-extrabold text-[11px] animate-pulse">● Required field missing</span>}
            </label>
            <input
              id="field-destination"
              type="text"
              placeholder="e.g. Dubai, UAE"
              value={formData.destination}
              onChange={(e) => handleFieldChange('destination', e.target.value)}
              className={`w-full p-3 rounded-xl text-xs font-semibold focus:outline-none transition-all ${
                fieldErrors.destination
                  ? 'bg-red-50/80 border-2 border-red-500 text-red-950 ring-4 ring-red-100 placeholder-red-300'
                  : 'bg-slate-50 border border-slate-200 text-slate-800 focus:ring-2 focus:ring-brand-500/20'
              }`}
            />
            {fieldErrors.destination && (
              <p className="mt-1.5 text-[11px] font-bold text-red-600 flex items-center gap-1.5 animate-in fade-in">
                <AlertCircle className="w-3.5 h-3.5 text-red-500 shrink-0" />
                <span>{fieldErrors.destination}</span>
              </p>
            )}
          </div>
        </div>
      </div>

      {/* 2. Duration, Pricing & Features */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
        <h2 className="text-lg font-bold font-serif text-navy-950 border-b border-slate-100 pb-3 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-amber-500" />
          <span>Duration, Pricing &amp; Badges</span>
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Nights</label>
            <input
              type="number"
              min="1"
              value={formData.durationNights}
              onChange={(e) => setFormData({ ...formData, durationNights: Number(e.target.value) })}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Days</label>
            <input
              type="number"
              min="1"
              value={formData.durationDays}
              onChange={(e) => setFormData({ ...formData, durationDays: Number(e.target.value) })}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center justify-between">
              <span>Base Price (₹) *</span>
              {fieldErrors.basePrice && (
                <span className="text-[10px] font-bold text-red-600 bg-red-100 px-1.5 py-0.5 rounded">REQUIRED</span>
              )}
            </label>
            <input
              id="field-basePrice"
              type="number"
              value={formData.basePrice || ''}
              onChange={(e) => handleFieldChange('basePrice', Number(e.target.value))}
              placeholder="e.g. 50000"
              className={`w-full p-3 rounded-xl text-xs font-semibold focus:outline-none transition-all ${
                fieldErrors.basePrice
                  ? 'bg-red-50/80 border-2 border-red-500 text-red-950 ring-4 ring-red-100 placeholder-red-300'
                  : 'bg-slate-50 border border-slate-200 text-slate-800 focus:ring-2 focus:ring-brand-500/20'
              }`}
            />
            {fieldErrors.basePrice && (
              <p className="mt-1.5 text-[11px] font-bold text-red-600 flex items-center gap-1.5 animate-in fade-in">
                <AlertCircle className="w-3.5 h-3.5 text-red-500 shrink-0" />
                <span>{fieldErrors.basePrice}</span>
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center justify-between">
              <span>Offer Price (₹) *</span>
              {fieldErrors.discountedPrice && (
                <span className="text-[10px] font-bold text-red-600 bg-red-100 px-1.5 py-0.5 rounded">REQUIRED</span>
              )}
            </label>
            <input
              id="field-discountedPrice"
              type="number"
              value={formData.discountedPrice || ''}
              onChange={(e) => handleFieldChange('discountedPrice', Number(e.target.value))}
              placeholder="e.g. 45000"
              className={`w-full p-3 rounded-xl text-xs font-semibold focus:outline-none transition-all ${
                fieldErrors.discountedPrice
                  ? 'bg-red-50/80 border-2 border-red-500 text-red-950 ring-4 ring-red-100 placeholder-red-300'
                  : 'bg-slate-50 border border-slate-200 text-slate-800 focus:ring-2 focus:ring-brand-500/20'
              }`}
            />
            {fieldErrors.discountedPrice && (
              <p className="mt-1.5 text-[11px] font-bold text-red-600 flex items-center gap-1.5 animate-in fade-in">
                <AlertCircle className="w-3.5 h-3.5 text-red-500 shrink-0" />
                <span>{fieldErrors.discountedPrice}</span>
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Trip Style</label>
            <select
              value={formData.tripType}
              onChange={(e) => setFormData({ ...formData, tripType: e.target.value as TripType })}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none"
            >
              <option value="Customized">Customized Private Tour</option>
              <option value="Group Tour">Group Tour</option>
              <option value="Honeymoon">Honeymoon Special</option>
              <option value="Luxury Expedition">Luxury Expedition</option>
              <option value="Family Holiday">Family Holiday</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Hotel Category</label>
            <select
              value={formData.hotelRating}
              onChange={(e) => setFormData({ ...formData, hotelRating: Number(e.target.value) })}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none"
            >
              <option value="3">3-Star Comfortable</option>
              <option value="4">4-Star Deluxe</option>
              <option value="5">5-Star Luxury</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Badge Tag</label>
            <input
              type="text"
              placeholder="e.g. Bestseller, Trending, Luxury Special"
              value={formData.badge}
              onChange={(e) => setFormData({ ...formData, badge: e.target.value })}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none"
            />
          </div>
        </div>

        {/* Toggles */}
        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center gap-6 text-xs font-bold text-slate-700">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.featured}
              onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
              className="w-4 h-4 rounded text-brand-500 focus:ring-brand-500"
            />
            <span>Featured on Home Page</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.active}
              onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
              className="w-4 h-4 rounded text-brand-500 focus:ring-brand-500"
            />
            <span>Active &amp; Visible to Public</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.flightsIncluded}
              onChange={(e) => setFormData({ ...formData, flightsIncluded: e.target.checked })}
              className="w-4 h-4 rounded text-brand-500 focus:ring-brand-500"
            />
            <span>Flights Included</span>
          </label>
        </div>
      </div>

      {/* 3. Media & Imagery */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
        <h2 className="text-lg font-bold font-serif text-navy-950 border-b border-slate-100 pb-3 flex items-center gap-2">
          <ImageIcon className="w-5 h-5 text-blue-500" />
          <span>Photos &amp; Visual Gallery</span>
        </h2>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center justify-between">
            <span>
              Cover / Hero Image URL <span className="text-red-500">*</span>
            </span>
            {fieldErrors.heroImage && (
              <span className="text-[10px] font-bold text-red-600 bg-red-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                <AlertCircle className="w-3 h-3 text-red-600" />
                MISSING IMAGE URL
              </span>
            )}
          </label>
          <input
            id="field-heroImage"
            type="url"
            placeholder="https://images.unsplash.com/..."
            value={formData.heroImage}
            onChange={(e) => handleFieldChange('heroImage', e.target.value)}
            className={`w-full p-3 rounded-xl text-xs focus:outline-none transition-all ${
              fieldErrors.heroImage
                ? 'bg-red-50/80 border-2 border-red-500 text-red-950 ring-4 ring-red-100 placeholder-red-300'
                : 'bg-slate-50 border border-slate-200 text-slate-800 focus:ring-2 focus:ring-brand-500/20'
            }`}
          />
          {fieldErrors.heroImage && (
            <p className="mt-1.5 text-[11px] font-bold text-red-600 flex items-center gap-1.5 animate-in fade-in">
              <AlertCircle className="w-3.5 h-3.5 text-red-500 shrink-0" />
              <span>{fieldErrors.heroImage}</span>
            </p>
          )}
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Gallery Image URLs (One URL per line)</label>
          <textarea
            rows={3}
            placeholder="https://images.unsplash.com/photo-1&#10;https://images.unsplash.com/photo-2"
            value={formData.galleryText}
            onChange={(e) => setFormData({ ...formData, galleryText: e.target.value })}
            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          />
        </div>
      </div>

      {/* 4. Overview, Highlights, Inclusions & Exclusions */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
        <h2 className="text-lg font-bold font-serif text-navy-950 border-b border-slate-100 pb-3">
          Overview, Highlights &amp; Checklists
        </h2>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Tour Overview</label>
          <textarea
            rows={3}
            placeholder="Describe the experience, destination vibe, and unique selling points..."
            value={formData.overview}
            onChange={(e) => setFormData({ ...formData, overview: e.target.value })}
            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Key Highlights (1 per line)</label>
            <textarea
              rows={5}
              placeholder="Burj Khalifa 124th Floor&#10;Desert Safari with BBQ Dinner&#10;Marina Dhow Cruise"
              value={formData.highlightsText}
              onChange={(e) => setFormData({ ...formData, highlightsText: e.target.value })}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-emerald-700 mb-1">Inclusions (1 per line)</label>
            <textarea
              rows={5}
              placeholder="5 Nights Hotel Stay&#10;Daily Breakfast Buffet&#10;Airport Private Transfers"
              value={formData.inclusionsText}
              onChange={(e) => setFormData({ ...formData, inclusionsText: e.target.value })}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-red-700 mb-1">Exclusions (1 per line)</label>
            <textarea
              rows={5}
              placeholder="International Airfare&#10;Personal Expenses&#10;Tourist City Taxes"
              value={formData.exclusionsText}
              onChange={(e) => setFormData({ ...formData, exclusionsText: e.target.value })}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-red-500/20"
            />
          </div>
        </div>
      </div>

      {/* 5. Dynamic Day-wise Itinerary Builder */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-bold font-serif text-navy-950">
              Dynamic Day-by-Day Itinerary Builder
            </h2>
            <p className="text-xs text-slate-500">
              Add days and customize each day&apos;s schedule, meals, and accommodations.
            </p>
          </div>

          <button
            type="button"
            onClick={handleAddDay}
            className="px-4 py-2 rounded-xl bg-brand-50 hover:bg-brand-100 text-brand-600 font-bold text-xs flex items-center gap-1.5 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add Day {itinerary.length + 1}</span>
          </button>
        </div>

        <div className="space-y-4">
          {itinerary.map((day, idx) => (
            <div key={idx} className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs uppercase tracking-wider text-brand-600 flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-brand-500 text-white flex items-center justify-center font-bold text-xs">
                    {day.dayNumber}
                  </span>
                  <span>Day {day.dayNumber} Details</span>
                </span>

                {itinerary.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveDay(idx)}
                    className="p-1 text-slate-400 hover:text-red-500 transition-colors"
                    title="Remove Day"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Day Title</label>
                <input
                  type="text"
                  placeholder="e.g. Arrival in Dubai & Marina Dhow Cruise"
                  value={day.title}
                  onChange={(e) => handleDayChange(idx, 'title', e.target.value)}
                  className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Day Description</label>
                <textarea
                  rows={2}
                  placeholder="Describe the day's experiences, morning/afternoon timing..."
                  value={day.description}
                  onChange={(e) => handleDayChange(idx, 'description', e.target.value)}
                  className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Meals Included</label>
                  <input
                    type="text"
                    placeholder="e.g. Breakfast, BBQ Dinner"
                    value={day.meals || ''}
                    onChange={(e) => handleDayChange(idx, 'meals', e.target.value)}
                    className="w-full p-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Hotel / Stay</label>
                  <input
                    type="text"
                    placeholder="e.g. 5-Star Hotel or Resort"
                    value={day.hotel || ''}
                    onChange={(e) => handleDayChange(idx, 'hotel', e.target.value)}
                    className="w-full p-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Validation Warning Box */}
      {Object.keys(fieldErrors).length > 0 && (
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-red-500/10 via-red-500/5 to-amber-500/10 border-2 border-red-400 text-red-900 shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-in fade-in slide-in-from-bottom-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-600 text-white flex items-center justify-center shrink-0 shadow-md">
              <AlertCircle className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-red-900 flex items-center gap-2">
                <span>Please fill in {Object.keys(fieldErrors).length} required field{Object.keys(fieldErrors).length > 1 ? 's' : ''} marked in red</span>
              </h4>
              <p className="text-xs text-red-700 mt-0.5">
                Laal rang se marked fields khali hain! Form submit karne ke liye unhe fill karein.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              const firstKey = Object.keys(fieldErrors)[0];
              const el = document.getElementById(`field-${firstKey}`);
              if (el) {
                el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                el.focus();
              }
            }}
            className="px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl shadow-md hover:shadow-lg transition-all shrink-0 flex items-center gap-2"
          >
            <span>Jump to First Missing Field</span>
            <AlertCircle className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Save Action Buttons */}
      <div className="flex items-center justify-between pt-4">
        <button
          type="button"
          onClick={() => router.push('/admin/packages')}
          className="px-6 py-3 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-50 transition-colors"
        >
          Cancel &amp; Return
        </button>

        <button
          type="submit"
          disabled={loading}
          className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-brand-500 via-brand-600 to-orange-600 hover:from-brand-600 hover:to-orange-700 text-white font-bold text-sm flex items-center gap-2 shadow-xl shadow-brand-500/25 disabled:opacity-70 transition-all"
        >
          <Save className="w-4 h-4" />
          <span>{loading ? 'Saving Package...' : isEdit ? 'Update Package' : 'Publish New Tour Package'}</span>
        </button>
      </div>
    </form>
  );
}
