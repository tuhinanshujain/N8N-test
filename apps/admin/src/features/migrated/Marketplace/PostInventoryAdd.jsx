import React, { useCallback, useMemo, useState } from 'react'

function PostInventoryAdd() {
	const [currentStep, setCurrentStep] = useState(1)
	const [selectedServiceType, setSelectedServiceType] = useState(null)
	const [hotelForm, setHotelForm] = useState({
		hotelName: 'grand-palace',
		roomType: 'standard',
		mealPlan: 'cp',
		numberOfNights: '',
		roomsAvailable: '',
		availabilityFrom: '',
		availabilityTo: '',
	})

	const [flightForm, setFlightForm] = useState({
		airline: 'indigo',
		flightNumber: '',
		from: '',
		to: '',
		departureDate: '',
		cabinClass: 'economy',
		seatsAvailable: '',
	})

	const [transferForm, setTransferForm] = useState({
		pickupLocation: '',
		dropLocation: '',
		vehicleType: 'sedan',
		vehicleCapacity: '',
		serviceDate: '',
		unitsAvailable: '',
	})

	const [sightseeingForm, setSightseeingForm] = useState({
		activityName: '',
		location: '',
		duration: 'half-day',
		activityDate: '',
		ticketsAvailable: '',
		inclusionNotes: '',
	})

	const [pricingForm, setPricingForm] = useState({
		basePrice: '',
		currency: 'USD',
		taxesIncluded: true,
		markupAllowed: false,
		minOrderQty: 1,
		maxOrderQty: '',
		specialNotes: '',
	})

	const [policiesForm, setPoliciesForm] = useState({
		cancellationPolicy: 'non-refundable',
		validityDate: '',
		supportingFiles: [],
	})

	const serviceTypes = useMemo(
		() => [
			{ key: 'hotel', label: 'Hotel', description: 'Hotel rooms and accommodations', emoji: '🏨' },
			{ key: 'flight', label: 'Flight', description: 'Flight seats and tickets', emoji: '✈️' },
			{ key: 'transfer', label: 'Transfer', description: 'Transportation services', emoji: '🚌' },
			{ key: 'sightseeing', label: 'Sightseeing', description: 'Tours and activities', emoji: '🎟' },
		],
		[]
	)

	const handleSelectService = useCallback((key) => {
		setSelectedServiceType(key)
	}, [])

	const handleNext = useCallback(() => {
		if (currentStep === 1 && !selectedServiceType) return
		setCurrentStep((s) => Math.min(3, s + 1))
	}, [currentStep, selectedServiceType])

	const handlePrevious = useCallback(() => {
		setCurrentStep((s) => Math.max(1, s - 1))
	}, [])

	const handleCancel = useCallback(() => {
		// Replace with navigation if using a router
		// e.g., navigate('/marketplace')
		// For now, just reset
		setCurrentStep(1)
		setSelectedServiceType(null)
		console.log('Cancelled creating inventory')
	}, [])

	const handleSaveDraft = useCallback(() => {
		console.log('Saved draft', { currentStep, selectedServiceType })
	}, [currentStep, selectedServiceType])

	const handlePublish = useCallback(() => {
		if (currentStep === 1 && !selectedServiceType) return
		console.log('Published inventory', { selectedServiceType })
	}, [currentStep, selectedServiceType])

	const isNextDisabled = currentStep === 1 && !selectedServiceType

	return (
		<div className="min-h-screen bg-gray-50">
			<div className="bg-white border-b border-gray-200 px-6 py-4">
				<div className="flex items-center justify-between">
					<h1 className="text-2xl font-bold text-gray-900">Post New Inventory</h1>
					<div className="flex items-center space-x-4">
						<div className="flex items-center">
							<div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${currentStep >= 1 ? 'bg-orange-600 text-white' : 'bg-gray-200 text-gray-600'}`}>1</div>
							<span className={`ml-2 text-sm ${currentStep >= 1 ? 'text-orange-600' : 'text-gray-600'}`}>Service Details</span>
							<i className="ri-arrow-right-line text-gray-400 ml-4"></i>
						</div>
						<div className="flex items-center">
							<div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${currentStep >= 2 ? 'bg-orange-600 text-white' : 'bg-gray-200 text-gray-600'}`}>2</div>
							<span className={`ml-2 text-sm ${currentStep >= 2 ? 'text-orange-600' : 'text-gray-600'}`}>Pricing</span>
							<i className="ri-arrow-right-line text-gray-400 ml-4"></i>
						</div>
						<div className="flex items-center">
							<div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${currentStep >= 3 ? 'bg-orange-600 text-white' : 'bg-gray-200 text-gray-600'}`}>3</div>
							<span className={`ml-2 text-sm ${currentStep >= 3 ? 'text-orange-600' : 'text-gray-600'}`}>Policies & Review</span>
                    </div>
					<div className="flex items-center space-x-3">
						<button type="button" onClick={handleCancel} className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center border border-gray-300 text-gray-700 hover:bg-gray-50 px-4 py-2 text-sm">
							Cancel
						</button>
						<button type="button" onClick={handleSaveDraft} className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center border border-gray-300 text-gray-700 hover:bg-gray-50 px-4 py-2 text-sm">
							Save Draft
						</button>
						<button type="button" onClick={handlePublish} className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center bg-orange-600 text-white hover:bg-orange-700 px-4 py-2 text-sm">
							Publish
						</button>
					</div>
				</div>
			</div>

			<div className="bg-white border-b border-gray-200 px-6 py-2">
				<div className="flex items-center space-x-2 text-sm text-gray-600">
					<span className="cursor-pointer hover:text-orange-600">Home</span>
					<i className="ri-arrow-right-s-line"></i>
					<span className="cursor-pointer hover:text-orange-600">Marketplace</span>
					<i className="ri-arrow-right-s-line"></i>
					<span className="text-gray-900">Post Inventory</span>
				</div>
			</div>

			<div className="max-w-4xl mx-auto p-6">
                    <div className="bg-white rounded-lg border border-gray-200 p-6">
						{currentStep === 1 && (
							<div className="space-y-6">
								<h3 className="text-lg font-medium text-gray-900 mb-4">Select Service Type</h3>
								<div className="grid grid-cols-2 gap-4">
								{serviceTypes.map((service) => {
									const isActive = selectedServiceType === service.key
  return (
										<button
											key={service.key}
											onClick={() => handleSelectService(service.key)}
											className={`p-4 border-2 rounded-lg text-left transition-all cursor-pointer ${isActive ? 'border-orange-500 bg-orange-50' : 'border-gray-200 hover:border-gray-300'}`}
										>
											<div className="flex items-center space-x-3">
												<span className="text-2xl">{service.emoji}</span>
    <div>
													<h4 className="font-medium text-gray-900">{service.label}</h4>
													<p className="text-sm text-gray-600">{service.description}</p>
												</div>
											</div>
										</button>
									)
								})}
							</div>
                            {selectedServiceType === 'hotel' && (
								<div className="mt-8">
									<h3 className="text-lg font-medium text-gray-900 mb-4">Service Details</h3>
									<div className="grid grid-cols-2 gap-4">
										<div className="">
											<label className="block text-sm font-medium text-gray-700 mb-1">Hotel Name *</label>
											<select
												className="w-full px-3 py-2 pr-8 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-sm"
												value={hotelForm.hotelName}
												onChange={(e) => setHotelForm({ ...hotelForm, hotelName: e.target.value })}
											>
												<option value="grand-palace">Grand Palace Hotel</option>
												<option value="seaside-resort">Seaside Resort</option>
												<option value="mountain-view">Mountain View Resort</option>
												<option value="add-new">+ Add New Hotel</option>
											</select>
										</div>
										<div className="">
											<label className="block text-sm font-medium text-gray-700 mb-1">Room Type *</label>
											<select
												className="w-full px-3 py-2 pr-8 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-sm"
												value={hotelForm.roomType}
												onChange={(e) => setHotelForm({ ...hotelForm, roomType: e.target.value })}
											>
												<option value="standard">Standard Room</option>
												<option value="deluxe">Deluxe Room</option>
												<option value="suite">Suite</option>
												<option value="executive">Executive Room</option>
											</select>
										</div>
										<div className="">
											<label className="block text-sm font-medium text-gray-700 mb-1">Meal Plan</label>
											<select
												className="w-full px-3 py-2 pr-8 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-sm"
												value={hotelForm.mealPlan}
												onChange={(e) => setHotelForm({ ...hotelForm, mealPlan: e.target.value })}
											>
												<option value="cp">CP (Continental Plan)</option>
												<option value="ep">EP (European Plan)</option>
												<option value="map">MAP (Modified American Plan)</option>
												<option value="ai">AI (All Inclusive)</option>
											</select>
										</div>
										<div className="">
											<label className="block text-sm font-medium text-gray-700 mb-1">Number of Nights</label>
											<div className="relative">
												<input
													placeholder="e.g., 3"
													className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-sm"
													type="number"
													value={hotelForm.numberOfNights}
													onChange={(e) => setHotelForm({ ...hotelForm, numberOfNights: e.target.value })}
												/>
											</div>
										</div>
										<div className="">
											<label className="block text-sm font-medium text-gray-700 mb-1">Rooms Available *</label>
											<div className="relative">
												<input
													placeholder="e.g., 5"
													className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-sm"
													type="number"
													value={hotelForm.roomsAvailable}
													onChange={(e) => setHotelForm({ ...hotelForm, roomsAvailable: e.target.value })}
												/>
											</div>
										</div>
										<div></div>
										<div className="">
											<label className="block text-sm font-medium text-gray-700 mb-1">Availability From *</label>
											<div className="relative">
												<input
													className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-sm"
													type="date"
													value={hotelForm.availabilityFrom}
													onChange={(e) => setHotelForm({ ...hotelForm, availabilityFrom: e.target.value })}
												/>
											</div>
										</div>
										<div className="">
											<label className="block text-sm font-medium text-gray-700 mb-1">Availability To *</label>
											<div className="relative">
												<input
													className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-sm"
													type="date"
													value={hotelForm.availabilityTo}
													onChange={(e) => setHotelForm({ ...hotelForm, availabilityTo: e.target.value })}
												/>
											</div>
										</div>
									</div>
								</div>
							)}

							{selectedServiceType === 'flight' && (
								<div className="mt-8">
									<h3 className="text-lg font-medium text-gray-900 mb-4">Service Details</h3>
									<div className="grid grid-cols-2 gap-4">
										<div className="">
											<label className="block text-sm font-medium text-gray-700 mb-1">Airline *</label>
											<select
												className="w-full px-3 py-2 pr-8 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-sm"
												value={flightForm.airline}
												onChange={(e) => setFlightForm({ ...flightForm, airline: e.target.value })}
											>
												<option value="indigo">IndiGo</option>
												<option value="emirates">Emirates</option>
												<option value="spicejet">SpiceJet</option>
												<option value="air-india">Air India</option>
												<option value="add-new">+ Add New Airline</option>
											</select>
										</div>
										<div className="">
											<label className="block text-sm font-medium text-gray-700 mb-1">Flight Number</label>
											<div className="relative">
												<input
													placeholder="e.g., 6E-123"
													className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-sm"
													type="text"
													value={flightForm.flightNumber}
													onChange={(e) => setFlightForm({ ...flightForm, flightNumber: e.target.value })}
												/>
											</div>
										</div>
										<div className="">
											<label className="block text-sm font-medium text-gray-700 mb-1">From *</label>
											<div className="relative">
												<input
													placeholder="e.g., Delhi"
													className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-sm"
													type="text"
													value={flightForm.from}
													onChange={(e) => setFlightForm({ ...flightForm, from: e.target.value })}
												/>
											</div>
										</div>
										<div className="">
											<label className="block text-sm font-medium text-gray-700 mb-1">To *</label>
											<div className="relative">
												<input
													placeholder="e.g., Mumbai"
													className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-sm"
													type="text"
													value={flightForm.to}
													onChange={(e) => setFlightForm({ ...flightForm, to: e.target.value })}
												/>
											</div>
										</div>
										<div className="">
											<label className="block text-sm font-medium text-gray-700 mb-1">Departure Date *</label>
											<div className="relative">
												<input
													className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-sm"
													type="date"
													value={flightForm.departureDate}
													onChange={(e) => setFlightForm({ ...flightForm, departureDate: e.target.value })}
												/>
											</div>
										</div>
										<div className="">
											<label className="block text-sm font-medium text-gray-700 mb-1">Cabin Class *</label>
											<select
												className="w-full px-3 py-2 pr-8 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-sm"
												value={flightForm.cabinClass}
												onChange={(e) => setFlightForm({ ...flightForm, cabinClass: e.target.value })}
											>
												<option value="economy">Economy</option>
												<option value="business">Business</option>
												<option value="first">First Class</option>
											</select>
										</div>
										<div className="">
											<label className="block text-sm font-medium text-gray-700 mb-1">Seats Available *</label>
											<div className="relative">
												<input
													placeholder="e.g., 20"
													className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-sm"
													type="number"
													value={flightForm.seatsAvailable}
													onChange={(e) => setFlightForm({ ...flightForm, seatsAvailable: e.target.value })}
												/>
											</div>
										</div>
									</div>
								</div>
							)}

							{selectedServiceType === 'transfer' && (
								<div className="mt-8">
									<h3 className="text-lg font-medium text-gray-900 mb-4">Service Details</h3>
									<div className="grid grid-cols-2 gap-4">
										<div className="">
											<label className="block text-sm font-medium text-gray-700 mb-1">Pickup Location *</label>
											<div className="relative">
												<input
													placeholder="e.g., Mumbai Airport"
													className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-sm"
													type="text"
													value={transferForm.pickupLocation}
													onChange={(e) => setTransferForm({ ...transferForm, pickupLocation: e.target.value })}
												/>
											</div>
										</div>
										<div className="">
											<label className="block text-sm font-medium text-gray-700 mb-1">Drop Location *</label>
											<div className="relative">
												<input
													placeholder="e.g., Colaba Hotels"
													className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-sm"
													type="text"
													value={transferForm.dropLocation}
													onChange={(e) => setTransferForm({ ...transferForm, dropLocation: e.target.value })}
												/>
											</div>
										</div>
										<div className="">
											<label className="block text-sm font-medium text-gray-700 mb-1">Vehicle Type *</label>
											<select
												className="w-full px-3 py-2 pr-8 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-sm"
												value={transferForm.vehicleType}
												onChange={(e) => setTransferForm({ ...transferForm, vehicleType: e.target.value })}
											>
												<option value="sedan">Sedan</option>
												<option value="suv">SUV</option>
												<option value="hatchback">Hatchback</option>
												<option value="luxury">Luxury Car</option>
												<option value="bus">Bus</option>
											</select>
										</div>
										<div className="">
											<label className="block text-sm font-medium text-gray-700 mb-1">Vehicle Capacity</label>
											<div className="relative">
												<input
													placeholder="e.g., 4 passengers"
													className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-sm"
													type="text"
													value={transferForm.vehicleCapacity}
													onChange={(e) => setTransferForm({ ...transferForm, vehicleCapacity: e.target.value })}
												/>
											</div>
										</div>
										<div className="">
											<label className="block text-sm font-medium text-gray-700 mb-1">Service Date *</label>
											<div className="relative">
												<input
													className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-sm"
													type="date"
													value={transferForm.serviceDate}
													onChange={(e) => setTransferForm({ ...transferForm, serviceDate: e.target.value })}
												/>
											</div>
										</div>
										<div className="">
											<label className="block text-sm font-medium text-gray-700 mb-1">Units Available *</label>
											<div className="relative">
												<input
													placeholder="e.g., 10"
													className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-sm"
													type="number"
													value={transferForm.unitsAvailable}
													onChange={(e) => setTransferForm({ ...transferForm, unitsAvailable: e.target.value })}
												/>
											</div>
										</div>
									</div>
								</div>
							)}

							{selectedServiceType === 'sightseeing' && (
								<div className="mt-8">
									<h3 className="text-lg font-medium text-gray-900 mb-4">Service Details</h3>
									<div className="grid grid-cols-2 gap-4">
										<div className="">
											<label className="block text-sm font-medium text-gray-700 mb-1">Activity Name *</label>
											<div className="relative">
												<input
													placeholder="e.g., Taj Mahal Sunrise Tour"
													className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-sm"
													type="text"
													value={sightseeingForm.activityName}
													onChange={(e) => setSightseeingForm({ ...sightseeingForm, activityName: e.target.value })}
												/>
											</div>
										</div>
										<div className="">
											<label className="block text-sm font-medium text-gray-700 mb-1">Location *</label>
											<div className="relative">
												<input
													placeholder="e.g., Agra"
													className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-sm"
													type="text"
													value={sightseeingForm.location}
													onChange={(e) => setSightseeingForm({ ...sightseeingForm, location: e.target.value })}
												/>
											</div>
										</div>
										<div className="">
											<label className="block text-sm font-medium text-gray-700 mb-1">Duration</label>
											<select
												className="w-full px-3 py-2 pr-8 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-sm"
												value={sightseeingForm.duration}
												onChange={(e) => setSightseeingForm({ ...sightseeingForm, duration: e.target.value })}
											>
												<option value="half-day">Half Day (4 hours)</option>
												<option value="full-day">Full Day (8 hours)</option>
												<option value="custom">Custom Duration</option>
											</select>
										</div>
										<div className="">
											<label className="block text-sm font-medium text-gray-700 mb-1">Activity Date *</label>
											<div className="relative">
												<input
													className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-sm"
													type="date"
													value={sightseeingForm.activityDate}
													onChange={(e) => setSightseeingForm({ ...sightseeingForm, activityDate: e.target.value })}
												/>
											</div>
										</div>
										<div className="">
											<label className="block text-sm font-medium text-gray-700 mb-1">Tickets Available *</label>
											<div className="relative">
												<input
													placeholder="e.g., 15"
													className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-sm"
													type="number"
													value={sightseeingForm.ticketsAvailable}
													onChange={(e) => setSightseeingForm({ ...sightseeingForm, ticketsAvailable: e.target.value })}
												/>
											</div>
										</div>
										<div className="col-span-2">
											<label className="block text-sm font-medium text-gray-700 mb-1">Inclusion Notes</label>
											<textarea
												placeholder="e.g., Guide, transport, entrance fees included"
												className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-sm"
												rows={3}
												value={sightseeingForm.inclusionNotes}
												onChange={(e) => setSightseeingForm({ ...sightseeingForm, inclusionNotes: e.target.value })}
											/>
										</div>
									</div>
                                </div>
                            )}
							</div>
						)}

						{currentStep === 2 && (
							<div className="space-y-6">
								<h3 className="text-lg font-medium text-gray-900">Pricing & Terms</h3>
								<div className="grid grid-cols-2 gap-4">
									<div className="flex space-x-2">
										<div className="flex-1">
											<label className="block text-sm font-medium text-gray-700 mb-1">Base Price *</label>
											<div className="relative">
												<input
													placeholder="0.00"
													className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-sm"
													type="number"
													value={pricingForm.basePrice}
													onChange={(e) => setPricingForm({ ...pricingForm, basePrice: e.target.value })}
												/>
											</div>
										</div>
										<div className="w-24">
											<label className="block text-sm font-medium text-gray-700 mb-1">Currency</label>
											<select
												className="w-full px-3 py-2 pr-8 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-sm"
												value={pricingForm.currency}
												onChange={(e) => setPricingForm({ ...pricingForm, currency: e.target.value })}
											>
												<option value="USD">USD ($)</option>
												<option value="EUR">EUR (€)</option>
												<option value="INR">INR (₹)</option>
												<option value="GBP">GBP (£)</option>
											</select>
										</div>
									</div>
									<div className="flex items-center space-x-4 pt-6">
										<label className="flex items-center space-x-2 cursor-pointer">
											<input
												className="rounded border-gray-300 text-orange-600 focus:ring-orange-500"
												type="checkbox"
												checked={pricingForm.taxesIncluded}
												onChange={(e) => setPricingForm({ ...pricingForm, taxesIncluded: e.target.checked })}
											/>
											<span className="text-sm text-gray-700">Taxes Included</span>
										</label>
										<label className="flex items-center space-x-2 cursor-pointer">
											<input
												className="rounded border-gray-300 text-orange-600 focus:ring-orange-500"
												type="checkbox"
												checked={pricingForm.markupAllowed}
												onChange={(e) => setPricingForm({ ...pricingForm, markupAllowed: e.target.checked })}
											/>
											<span className="text-sm text-gray-700">Markup Allowed</span>
										</label>
									</div>
									<div className="">
										<label className="block text-sm font-medium text-gray-700 mb-1">Minimum Order Quantity</label>
										<div className="relative">
											<input
												placeholder="1"
												className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-sm"
												type="number"
												value={pricingForm.minOrderQty}
												onChange={(e) => setPricingForm({ ...pricingForm, minOrderQty: e.target.value })}
											/>
										</div>
									</div>
									<div className="">
										<label className="block text-sm font-medium text-gray-700 mb-1">Maximum Order Quantity</label>
										<div className="relative">
											<input
												placeholder="No limit"
												className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-sm"
												type="number"
												value={pricingForm.maxOrderQty}
												onChange={(e) => setPricingForm({ ...pricingForm, maxOrderQty: e.target.value })}
											/>
										</div>
									</div>
									<div className="col-span-2">
										<label className="block text-sm font-medium text-gray-700 mb-1">Special Notes</label>
										<textarea
											placeholder="Any special terms, conditions, or notes for buyers"
											className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-sm"
											rows={3}
											value={pricingForm.specialNotes}
											onChange={(e) => setPricingForm({ ...pricingForm, specialNotes: e.target.value })}
										/>
									</div>
                                </div>
								</div>
                        )}

						{currentStep === 3 && (
							<div className="space-y-6">
								<h3 className="text-lg font-medium text-gray-900">Policies & Review</h3>
								<div className="grid grid-cols-2 gap-4">
									<div className="">
										<label className="block text-sm font-medium text-gray-700 mb-1">Cancellation Policy *</label>
										<select
											className="w-full px-3 py-2 pr-8 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-sm"
											value={policiesForm.cancellationPolicy}
											onChange={(e) => setPoliciesForm({ ...policiesForm, cancellationPolicy: e.target.value })}
										>
											<option value="non-refundable">Non-refundable</option>
											<option value="partially-refundable">Partially refundable</option>
											<option value="fully-refundable">Fully refundable</option>
											<option value="custom">Custom Policy</option>
										</select>
									</div>
									<div className="">
										<label className="block text-sm font-medium text-gray-700 mb-1">Validity Period *</label>
										<div className="relative">
											<input
												className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-sm"
												type="date"
												value={policiesForm.validityDate}
												onChange={(e) => setPoliciesForm({ ...policiesForm, validityDate: e.target.value })}
											/>
										</div>
									</div>
									<div className="col-span-2">
										<label className="block text-sm font-medium text-gray-700 mb-1">Supporting Documents (Optional)</label>
										<div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
											<i className="ri-upload-cloud-line text-3xl text-gray-400 mb-2"></i>
											<p className="text-sm text-gray-600 mb-2">Upload allotment letters, confirmations, or other supporting documents</p>
											<input
												multiple
												accept=".pdf,.doc,.docx,.jpg,.png"
												id="file-upload"
												type="file"
												className="hidden"
												onChange={(e) => setPoliciesForm({ ...policiesForm, supportingFiles: Array.from(e.target.files || []) })}
											/>
											<label htmlFor="file-upload" className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 cursor-pointer">
												<i className="ri-attachment-line mr-2"></i>
												Choose Files
											</label>
										</div>
									</div>
								</div>

								<div>
									<div className="flex items-center justify-between mb-4">
										<h4 className="text-md font-medium text-gray-900">Preview</h4>
										<div className="flex space-x-2">
											<button type="button" className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center border border-gray-300 text-gray-700 hover:bg-gray-50 px-3 py-1.5 text-xs">
												<i className="ri-eye-line mr-2"></i>
												Show Preview
											</button>
											<button type="button" className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center border border-gray-300 text-gray-700 hover:bg-gray-50 px-3 py-1.5 text-xs">
												<i className="ri-external-link-line mr-2"></i>
												Full Preview
											</button>
										</div>
									</div>
								</div>
							</div>
						)}
                    </div>
                    <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-200">
						<button
							type="button"
							onClick={handlePrevious}
							className={`font-medium rounded-lg transition-all duration-200 whitespace-nowrap inline-flex items-center justify-center border border-gray-300 px-4 py-2 text-sm ${currentStep === 1 ? 'text-gray-700 opacity-50 cursor-not-allowed' : 'text-gray-700 hover:bg-gray-50'}`}
							disabled={currentStep === 1}
						>
							<i className="ri-arrow-left-line mr-2"></i>
							Previous
						</button>
						<div className="flex items-center space-x-3">
							<button
								type="button"
								onClick={handleNext}
								className={`font-medium rounded-lg transition-all duration-200 whitespace-nowrap inline-flex items-center justify-center px-4 py-2 text-sm ${isNextDisabled ? 'bg-orange-600 text-white opacity-50 cursor-not-allowed' : 'bg-orange-600 text-white hover:bg-orange-700'}`}
								disabled={isNextDisabled}
							>
								<i className="ri-arrow-right-line mr-2"></i>
								Next
							</button>
                        </div>
					</div>
				</div>
			</div>

			<div className="bg-white border-t border-gray-200 px-6 py-3 sticky bottom-0">
				<div className="flex items-center justify-between">
					<div className="text-sm text-gray-600">{selectedServiceType ? 'Unsaved changes' : 'Not saved'}</div>
					<div className="flex items-center space-x-3">
						<button type="button" onClick={handleCancel} className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center border border-gray-300 text-gray-700 hover:bg-gray-50 px-4 py-2 text-sm">
							Cancel
						</button>
						<button type="button" onClick={handleSaveDraft} className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center border border-gray-300 text-gray-700 hover:bg-gray-50 px-4 py-2 text-sm">
							Save Draft
						</button>
						<button type="button" onClick={handlePublish} className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer inline-flex items-center justify-center bg-orange-600 text-white hover:bg-orange-700 px-4 py-2 text-sm">
							Publish
						</button>
					</div>
				</div>
            </div>
    </div>
  )
}

export default PostInventoryAdd
