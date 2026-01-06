import { useState, useCallback, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MapContainer, TileLayer, GeoJSON, useMap } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import {
  X, Check, Search, MapPin, ArrowRight, ArrowLeft, Locate, Loader2,
  MousePointer2, Info, AlertCircle, Maximize, Trash2, Plus, Mountain,
  Home, Zap, Car, FileText, Upload, Image, CheckCircle, User, Mail,
  Phone, Shield, Building, Users, Send, Edit
} from 'lucide-react'

// ============================================================================
// STEP PROGRESS COMPONENT
// ============================================================================
const steps = [
  { id: 1, name: 'Adresse' },
  { id: 2, name: 'Parcelles' },
  { id: 3, name: 'Sélection' },
  { id: 4, name: 'Projet' },
  { id: 5, name: 'Documents' },
  { id: 6, name: 'Contact' },
  { id: 7, name: 'Récap' },
  { id: 8, name: 'Envoi' },
]

const StepProgress = ({ currentStep }) => {
  return (
    <div className="flex items-center space-x-1 md:space-x-2">
      {steps.map((step, index) => (
        <div key={step.id} className="flex items-center">
          <div className="flex flex-col items-center">
            <div
              className={`w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center text-sm font-semibold transition-all duration-300 ${
                step.id < currentStep
                  ? 'bg-forest-700 text-white'
                  : step.id === currentStep
                  ? 'bg-copper-500 text-white ring-4 ring-copper-200'
                  : 'bg-gray-200 text-gray-500'
              }`}
            >
              {step.id < currentStep ? <Check size={16} /> : step.id}
            </div>
            <span className={`hidden lg:block text-xs mt-1 ${
              step.id === currentStep ? 'text-copper-600 font-medium' : 'text-gray-400'
            }`}>
              {step.name}
            </span>
          </div>
          {index < steps.length - 1 && (
            <div
              className={`w-4 md:w-8 h-1 mx-1 rounded transition-all duration-300 ${
                step.id < currentStep ? 'bg-forest-700' : 'bg-gray-200'
              }`}
            />
          )}
        </div>
      ))}
    </div>
  )
}

// ============================================================================
// STEP 1 - ADDRESS
// ============================================================================
const Step1Address = ({ formData, updateFormData, nextStep }) => {
  const [query, setQuery] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [selectedAddress, setSelectedAddress] = useState(formData.address)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)

  const debounce = (func, delay) => {
    let timeoutId
    return (...args) => {
      clearTimeout(timeoutId)
      timeoutId = setTimeout(() => func(...args), delay)
    }
  }

  const searchAddresses = async (searchQuery) => {
    if (searchQuery.length < 3) {
      setSuggestions([])
      return
    }
    setIsLoading(true)
    setError(null)
    try {
      const response = await fetch(
        `https://api-adresse.data.gouv.fr/search/?q=${encodeURIComponent(searchQuery)}&limit=5&autocomplete=1`
      )
      if (!response.ok) throw new Error('Erreur lors de la recherche')
      const data = await response.json()
      const formattedSuggestions = data.features.map(feature => ({
        label: feature.properties.label,
        city: feature.properties.city,
        postcode: feature.properties.postcode,
        lat: feature.geometry.coordinates[1],
        lng: feature.geometry.coordinates[0]
      }))
      setSuggestions(formattedSuggestions)
      setShowSuggestions(true)
    } catch (err) {
      console.error('Error fetching addresses:', err)
      setError('Impossible de charger les adresses. Veuillez réessayer.')
      setSuggestions([])
    } finally {
      setIsLoading(false)
    }
  }

  const debouncedSearch = useCallback(debounce((q) => searchAddresses(q), 300), [])

  const handleInputChange = (e) => {
    const value = e.target.value
    setQuery(value)
    setSelectedAddress(null)
    setError(null)
    if (value.length >= 3) {
      debouncedSearch(value)
    } else {
      setSuggestions([])
      setShowSuggestions(false)
    }
  }

  const handleSelect = (address) => {
    setSelectedAddress(address)
    setQuery(address.label)
    setShowSuggestions(false)
    setSuggestions([])
    updateFormData('address', address)
  }

  const handleContinue = () => {
    if (selectedAddress) nextStep()
  }

  return (
    <div className="max-w-3xl mx-auto px-4 md:px-8">
      <div className="text-center mb-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center justify-center w-20 h-20 bg-forest-100 rounded-full mb-6"
        >
          <MapPin className="text-forest-600" size={40} />
        </motion.div>
        <h1 className="font-display font-bold text-3xl md:text-4xl text-gray-900 mb-4">
          Où se situe votre terrain ?
        </h1>
        <p className="text-lg text-gray-600 max-w-xl mx-auto">
          Commencez par entrer l'adresse de votre terrain pour localiser les parcelles cadastrales.
        </p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="relative"
      >
        <div className="relative">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" size={24} />
          <input
            type="text"
            value={query}
            onChange={handleInputChange}
            onFocus={() => { if (suggestions.length > 0) setShowSuggestions(true) }}
            placeholder="Entrez une adresse (ex: 123 rue de la Mairie, Lyon)"
            className="w-full pl-14 pr-14 py-5 text-lg bg-white border-2 border-gray-200 rounded-2xl focus:border-forest-500 focus:outline-none transition-colors shadow-sm"
          />
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            {isLoading ? (
              <Loader2 className="animate-spin text-forest-600" size={24} />
            ) : (
              <button className="p-2 bg-forest-100 rounded-xl text-forest-600 hover:bg-forest-200 transition-colors">
                <Locate size={24} />
              </button>
            )}
          </div>
        </div>

        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-2 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm"
          >
            {error}
          </motion.div>
        )}

        {showSuggestions && suggestions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-2xl shadow-xl overflow-hidden z-10"
          >
            {suggestions.map((suggestion, index) => (
              <button
                key={index}
                onClick={() => handleSelect(suggestion)}
                className="w-full px-5 py-4 text-left hover:bg-forest-50 transition-colors flex items-center space-x-3 border-b border-gray-100 last:border-0"
              >
                <MapPin className="text-forest-500 flex-shrink-0" size={20} />
                <div className="flex-1">
                  <div className="text-gray-900 font-medium">{suggestion.label}</div>
                  <div className="text-sm text-gray-500">{suggestion.city} • {suggestion.postcode}</div>
                </div>
              </button>
            ))}
          </motion.div>
        )}

        {!isLoading && query.length >= 3 && suggestions.length === 0 && showSuggestions && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-2xl shadow-xl p-5 z-10"
          >
            <p className="text-gray-500 text-center">Aucune adresse trouvée. Essayez une recherche différente.</p>
          </motion.div>
        )}
      </motion.div>

      {selectedAddress && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 p-6 bg-forest-50 border-2 border-forest-200 rounded-2xl"
        >
          <div className="flex items-start space-x-4">
            <div className="w-12 h-12 bg-forest-600 rounded-xl flex items-center justify-center flex-shrink-0">
              <MapPin className="text-white" size={24} />
            </div>
            <div>
              <p className="font-semibold text-gray-900">{selectedAddress.label}</p>
              <p className="text-sm text-gray-500 mt-1">
                Coordonnées : {selectedAddress.lat.toFixed(4)}, {selectedAddress.lng.toFixed(4)}
              </p>
            </div>
          </div>
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="mt-8 p-6 bg-copper-50 rounded-2xl border border-copper-100"
      >
        <h3 className="font-semibold text-copper-800 mb-2">💡 Conseil</h3>
        <p className="text-copper-700 text-sm">
          Entrez au moins 3 caractères pour voir les suggestions. Si votre terrain n'a pas d'adresse exacte, 
          utilisez celle du terrain voisin ou le nom de la rue la plus proche.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="mt-10 flex justify-end"
      >
        <button
          onClick={handleContinue}
          disabled={!selectedAddress}
          className={`flex items-center space-x-2 px-8 py-4 rounded-full font-semibold text-lg transition-all duration-300 ${
            selectedAddress
              ? 'bg-forest-700 text-white hover:bg-forest-600 shadow-lg hover:shadow-xl hover:-translate-y-1'
              : 'bg-gray-200 text-gray-400 cursor-not-allowed'
          }`}
        >
          <span>Continuer</span>
          <ArrowRight size={20} />
        </button>
      </motion.div>
    </div>
  )
}

// ============================================================================
// STEP 2 - MAP
// ============================================================================
function ChangeMapView({ center, zoom }) {
  const map = useMap()
  useEffect(() => {
    if (center) map.setView(center, zoom)
  }, [center, zoom, map])
  return null
}

const Step2Map = ({ formData, updateFormData, nextStep, prevStep }) => {
  const [selectedParcelles, setSelectedParcelles] = useState(formData.parcelles || [])
  const [cadastreData, setCadastreData] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const [geoJsonKey, setGeoJsonKey] = useState(0)

  const { address } = formData
  const center = address ? [address.lat, address.lng] : [46.603354, 1.888334]

  useEffect(() => {
    if (!address) {
      setError('Aucune adresse sélectionnée')
      return
    }

    const fetchCadastreData = async () => {
      setIsLoading(true)
      setError(null)
      try {
        const geom = { type: "Point", coordinates: [address.lng, address.lat] }
        const response = await fetch(
          `https://apicarto.ign.fr/api/cadastre/parcelle?geom=${encodeURIComponent(JSON.stringify(geom))}`
        )
        if (!response.ok) throw new Error('Erreur lors de la récupération des parcelles')
        const data = await response.json()
        if (!data.features || data.features.length === 0) {
          setError('Aucune parcelle cadastrale trouvée à cette adresse')
          setCadastreData(null)
          return
        }
        const formattedData = {
          type: "FeatureCollection",
          features: data.features.map((feature, index) => ({
            ...feature,
            id: `parcelle-${index}`,
            properties: {
              ...feature.properties,
              id: `parcelle-${index}`,
              section: feature.properties.section || 'N/A',
              numero: feature.properties.numero || 'N/A',
              surface: feature.properties.contenance || 0
            }
          }))
        }
        setCadastreData(formattedData)
      } catch (err) {
        console.error('Error fetching cadastre data:', err)
        setError('Impossible de charger les parcelles cadastrales. Veuillez réessayer.')
        setCadastreData(null)
      } finally {
        setIsLoading(false)
      }
    }

    fetchCadastreData()
  }, [address])

  const toggleParcelle = (feature) => {
    const parcelleId = feature.properties.id
    const isSelected = selectedParcelles.find(p => p.id === parcelleId)
    let newSelection
    if (isSelected) {
      newSelection = selectedParcelles.filter(p => p.id !== parcelleId)
    } else {
      const newParcelle = {
        id: parcelleId,
        section: feature.properties.section,
        numero: feature.properties.numero,
        surface: Math.round(feature.properties.surface)
      }
      newSelection = [...selectedParcelles, newParcelle]
    }
    setSelectedParcelles(newSelection)
    const surfaceTotale = newSelection.reduce((acc, p) => acc + p.surface, 0)
    updateFormData('parcelles', newSelection)
    updateFormData('surfaceTotale', surfaceTotale)
    setGeoJsonKey(prev => prev + 1)
  }

  const isSelected = (featureId) => selectedParcelles.some(p => p.id === featureId)

  const onEachFeature = (feature, layer) => {
    layer.on({
      click: () => toggleParcelle(feature),
      mouseover: (e) => {
        e.target.setStyle({ weight: 3, color: '#B87333', fillOpacity: 0.7 })
      },
      mouseout: (e) => {
        const selected = isSelected(feature.properties.id)
        e.target.setStyle({
          weight: 2,
          color: selected ? '#B87333' : '#1B4D3E',
          fillColor: selected ? '#B87333' : '#3d7d62',
          fillOpacity: selected ? 0.6 : 0.4
        })
      }
    })
    layer.bindPopup(`
      <div style="font-family: sans-serif;">
        <strong>${feature.properties.section} ${feature.properties.numero}</strong><br/>
        Surface: ${Math.round(feature.properties.surface)} m²<br/>
        Commune: ${feature.properties.commune || 'N/A'}
      </div>
    `)
  }

  const style = (feature) => {
    const selected = isSelected(feature.properties.id)
    return {
      fillColor: selected ? '#B87333' : '#3d7d62',
      weight: 2,
      opacity: 1,
      color: selected ? '#B87333' : '#1B4D3E',
      fillOpacity: selected ? 0.6 : 0.4
    }
  }

  const handleContinue = () => {
    if (selectedParcelles.length > 0) nextStep()
  }

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-8">
      <div className="text-center mb-8">
        <h1 className="font-display font-bold text-3xl md:text-4xl text-gray-900 mb-4">
          Sélectionnez vos parcelles
        </h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Cliquez sur les parcelles cadastrales que vous souhaitez inclure dans votre estimation.
        </p>
      </div>

      {!address && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center">
          <AlertCircle className="text-red-500 mx-auto mb-4" size={48} />
          <p className="text-red-700 font-semibold">Aucune adresse sélectionnée</p>
          <p className="text-red-600 text-sm mt-2">Veuillez retourner à l'étape précédente pour sélectionner une adresse.</p>
        </div>
      )}

      {address && (
        <div className="grid lg:grid-cols-3 gap-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="lg:col-span-2"
          >
            <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-200">
              <div className="bg-forest-700 text-white px-6 py-4 flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <MousePointer2 size={20} />
                  <span className="font-medium">{isLoading ? 'Chargement...' : 'Cliquez pour sélectionner'}</span>
                </div>
                <div className="text-sm bg-white/20 px-3 py-1 rounded-full">
                  {address.city || address.label}
                </div>
              </div>

              <div className="relative h-[400px] md:h-[500px]">
                {isLoading && (
                  <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-[1000] flex items-center justify-center">
                    <div className="text-center">
                      <Loader2 className="animate-spin text-forest-600 mx-auto mb-4" size={48} />
                      <p className="text-gray-700 font-medium">Chargement des parcelles cadastrales...</p>
                    </div>
                  </div>
                )}

                {error && (
                  <div className="absolute inset-0 bg-white z-[1000] flex items-center justify-center p-8">
                    <div className="text-center max-w-md">
                      <AlertCircle className="text-red-500 mx-auto mb-4" size={48} />
                      <p className="text-red-700 font-semibold mb-2">Erreur</p>
                      <p className="text-gray-600 text-sm">{error}</p>
                    </div>
                  </div>
                )}

                <MapContainer center={center} zoom={17} style={{ height: '100%', width: '100%' }} scrollWheelZoom={true}>
                  <ChangeMapView center={center} zoom={17} />
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  {cadastreData && (
                    <GeoJSON key={geoJsonKey} data={cadastreData} style={style} onEachFeature={onEachFeature} />
                  )}
                </MapContainer>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-6"
          >
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200">
              <h3 className="font-display font-semibold text-lg text-gray-900 mb-4">Parcelles sélectionnées</h3>
              {selectedParcelles.length === 0 ? (
                <p className="text-gray-500 text-sm">Aucune parcelle sélectionnée. Cliquez sur la carte pour commencer.</p>
              ) : (
                <div className="space-y-3">
                  {selectedParcelles.map((parcelle) => (
                    <div key={parcelle.id} className="flex items-center justify-between p-3 bg-forest-50 rounded-xl">
                      <span className="font-medium text-forest-800">{parcelle.section} {parcelle.numero}</span>
                      <span className="text-forest-600 font-semibold">{parcelle.surface} m²</span>
                    </div>
                  ))}
                  <div className="pt-3 border-t border-gray-200">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-gray-900">Surface totale</span>
                      <span className="font-display font-bold text-xl text-copper-600">
                        {selectedParcelles.reduce((acc, p) => acc + p.surface, 0)} m²
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="bg-copper-50 rounded-2xl p-6 border border-copper-100">
              <div className="flex items-start space-x-3">
                <Info className="text-copper-600 flex-shrink-0 mt-0.5" size={20} />
                <div>
                  <h4 className="font-semibold text-copper-800 mb-1">Besoin d'aide ?</h4>
                  <p className="text-copper-700 text-sm">
                    Vous pouvez sélectionner plusieurs parcelles si votre projet concerne un ensemble de terrains.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="mt-10 flex justify-between"
      >
        <button
          onClick={prevStep}
          className="flex items-center space-x-2 px-6 py-3 rounded-full font-semibold text-gray-600 hover:bg-gray-100 transition-colors"
        >
          <ArrowLeft size={20} />
          <span>Retour</span>
        </button>
        <button
          onClick={handleContinue}
          disabled={selectedParcelles.length === 0}
          className={`flex items-center space-x-2 px-8 py-4 rounded-full font-semibold text-lg transition-all duration-300 ${
            selectedParcelles.length > 0
              ? 'bg-forest-700 text-white hover:bg-forest-600 shadow-lg hover:shadow-xl hover:-translate-y-1'
              : 'bg-gray-200 text-gray-400 cursor-not-allowed'
          }`}
        >
          <span>Continuer</span>
          <ArrowRight size={20} />
        </button>
      </motion.div>
    </div>
  )
}

// ============================================================================
// STEP 3 - RECAP
// ============================================================================
const Step3Recap = ({ formData, updateFormData, nextStep, prevStep, goToStep }) => {
  const { address, parcelles, surfaceTotale } = formData

  const removeParcelle = (id) => {
    const newParcelles = parcelles.filter(p => p.id !== id)
    const newSurface = newParcelles.reduce((acc, p) => acc + p.surface, 0)
    updateFormData('parcelles', newParcelles)
    updateFormData('surfaceTotale', newSurface)
  }

  const displayParcelles = parcelles?.length > 0 ? parcelles : [
    { id: 1, section: "AB", numero: "0123", surface: 850 },
    { id: 2, section: "AB", numero: "0124", surface: 620 },
    { id: 3, section: "AB", numero: "0125", surface: 1200 },
  ]

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-8">
      <div className="text-center mb-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center justify-center w-20 h-20 bg-forest-100 rounded-full mb-6"
        >
          <Maximize className="text-forest-600" size={40} />
        </motion.div>
        <h1 className="font-display font-bold text-3xl md:text-4xl text-gray-900 mb-4">
          Récapitulatif de votre sélection
        </h1>
        <p className="text-lg text-gray-600 max-w-xl mx-auto">
          Vérifiez les parcelles sélectionnées avant de continuer.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200"
        >
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-10 h-10 bg-forest-100 rounded-xl flex items-center justify-center">
              <MapPin className="text-forest-600" size={20} />
            </div>
            <h3 className="font-display font-semibold text-lg text-gray-900">Localisation</h3>
          </div>
          <p className="text-gray-700 font-medium">{address?.label || "123 Rue de la République, 69001 Lyon"}</p>
          <button onClick={() => goToStep(1)} className="mt-4 text-sm text-forest-600 hover:text-forest-700 font-medium">
            Modifier l'adresse →
          </button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-copper-500 to-copper-600 rounded-2xl shadow-lg p-6 text-white"
        >
          <h3 className="font-display font-semibold text-lg mb-2 text-copper-100">Surface totale</h3>
          <div className="font-display font-bold text-5xl mb-2">{surfaceTotale || 2670} m²</div>
          <p className="text-copper-100">
            {displayParcelles.length} parcelle{displayParcelles.length > 1 ? 's' : ''} sélectionnée{displayParcelles.length > 1 ? 's' : ''}
          </p>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="mt-8 bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden"
      >
        <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
          <h3 className="font-display font-semibold text-lg text-gray-900">Détail des parcelles</h3>
        </div>
        <div className="divide-y divide-gray-100">
          {displayParcelles.map((parcelle, index) => (
            <motion.div
              key={parcelle.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 * index }}
              className="px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-forest-100 rounded-xl flex items-center justify-center">
                  <span className="font-display font-bold text-forest-700">{index + 1}</span>
                </div>
                <div>
                  <p className="font-semibold text-gray-900">Section {parcelle.section} - N° {parcelle.numero}</p>
                  <p className="text-sm text-gray-500">Parcelle cadastrale</p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <span className="font-display font-bold text-lg text-forest-700">{parcelle.surface} m²</span>
                <button
                  onClick={() => removeParcelle(parcelle.id)}
                  className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
          <button onClick={() => goToStep(2)} className="flex items-center space-x-2 text-forest-600 hover:text-forest-700 font-medium">
            <Plus size={18} />
            <span>Ajouter d'autres parcelles</span>
          </button>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="mt-10 flex justify-between"
      >
        <button onClick={prevStep} className="flex items-center space-x-2 px-6 py-3 rounded-full font-semibold text-gray-600 hover:bg-gray-100 transition-colors">
          <ArrowLeft size={20} />
          <span>Retour</span>
        </button>
        <button
          onClick={nextStep}
          className="flex items-center space-x-2 px-8 py-4 rounded-full font-semibold text-lg bg-forest-700 text-white hover:bg-forest-600 shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
        >
          <span>Continuer</span>
          <ArrowRight size={20} />
        </button>
      </motion.div>
    </div>
  )
}

// ============================================================================
// STEP 4 - PROJECT
// ============================================================================
const options = {
  topographie: [
    { value: 'plat', label: 'Plat', icon: '🏞️' },
    { value: 'legere_pente', label: 'Légère pente', icon: '⛰️' },
    { value: 'forte_pente', label: 'Forte pente', icon: '🏔️' },
  ],
  typeBien: [
    { value: 'terrain_nu', label: 'Terrain nu', icon: '🌱' },
    { value: 'avec_maison', label: 'Avec maison', icon: '🏠' },
    { value: 'avec_batiment', label: 'Avec bâtiment', icon: '🏢' },
    { value: 'avec_dependance', label: 'Avec dépendance', icon: '🏚️' },
  ],
  viabilisation: [
    { value: 'viabilise', label: 'Entièrement viabilisé', icon: '✅' },
    { value: 'partiel', label: 'Partiellement viabilisé', icon: '🔶' },
    { value: 'non_viabilise', label: 'Non viabilisé', icon: '❌' },
  ],
  acces: [
    { value: 'direct', label: 'Accès direct voie publique', icon: '🛣️' },
    { value: 'servitude', label: 'Servitude de passage', icon: '🚶' },
    { value: 'aucun', label: 'Aucun accès', icon: '🚫' },
  ],
}

const Step4Project = ({ formData, updateFormData, nextStep, prevStep }) => {
  const [projet, setProjet] = useState(formData.projet || {
    topographie: '',
    typeBien: '',
    viabilisation: '',
    acces: '',
    description: ''
  })

  const updateProjet = (field, value) => {
    const newProjet = { ...projet, [field]: value }
    setProjet(newProjet)
    updateFormData('projet', newProjet)
  }

  const isComplete = projet.topographie && projet.typeBien && projet.viabilisation && projet.acces

  const OptionSelector = ({ field, label, icon: Icon, optionsList }) => (
    <div className="space-y-3">
      <label className="flex items-center space-x-2 text-gray-700 font-medium">
        <Icon size={20} className="text-forest-600" />
        <span>{label}</span>
      </label>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {optionsList.map((option) => (
          <button
            key={option.value}
            onClick={() => updateProjet(field, option.value)}
            className={`p-4 rounded-xl border-2 text-left transition-all duration-300 ${
              projet[field] === option.value
                ? 'border-forest-500 bg-forest-50 shadow-md'
                : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm'
            }`}
          >
            <div className="text-2xl mb-2">{option.icon}</div>
            <div className={`font-medium text-sm ${projet[field] === option.value ? 'text-forest-700' : 'text-gray-700'}`}>
              {option.label}
            </div>
          </button>
        ))}
      </div>
    </div>
  )

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-8">
      <div className="text-center mb-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center justify-center w-20 h-20 bg-forest-100 rounded-full mb-6"
        >
          <FileText className="text-forest-600" size={40} />
        </motion.div>
        <h1 className="font-display font-bold text-3xl md:text-4xl text-gray-900 mb-4">Décrivez votre projet</h1>
        <p className="text-lg text-gray-600 max-w-xl mx-auto">
          Ces informations nous aideront à mieux évaluer le potentiel de votre terrain.
        </p>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
        <OptionSelector field="topographie" label="Topographie du terrain" icon={Mountain} optionsList={options.topographie} />
        <OptionSelector field="typeBien" label="Type de bien" icon={Home} optionsList={options.typeBien} />
        <OptionSelector field="viabilisation" label="Viabilisation" icon={Zap} optionsList={options.viabilisation} />
        <OptionSelector field="acces" label="Accès à la parcelle" icon={Car} optionsList={options.acces} />

        <div className="space-y-3">
          <label className="flex items-center space-x-2 text-gray-700 font-medium">
            <FileText size={20} className="text-forest-600" />
            <span>Description de votre projet (optionnel)</span>
          </label>
          <textarea
            value={projet.description}
            onChange={(e) => updateProjet('description', e.target.value)}
            placeholder="Décrivez votre projet de division, vos objectifs, contraintes particulières..."
            rows={4}
            className="w-full px-5 py-4 bg-white border-2 border-gray-200 rounded-xl focus:border-forest-500 focus:outline-none transition-colors resize-none"
          />
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="mt-10 flex justify-between">
        <button onClick={prevStep} className="flex items-center space-x-2 px-6 py-3 rounded-full font-semibold text-gray-600 hover:bg-gray-100 transition-colors">
          <ArrowLeft size={20} />
          <span>Retour</span>
        </button>
        <button
          onClick={nextStep}
          disabled={!isComplete}
          className={`flex items-center space-x-2 px-8 py-4 rounded-full font-semibold text-lg transition-all duration-300 ${
            isComplete
              ? 'bg-forest-700 text-white hover:bg-forest-600 shadow-lg hover:shadow-xl hover:-translate-y-1'
              : 'bg-gray-200 text-gray-400 cursor-not-allowed'
          }`}
        >
          <span>Continuer</span>
          <ArrowRight size={20} />
        </button>
      </motion.div>
    </div>
  )
}

// ============================================================================
// STEP 5 - DOCUMENTS
// ============================================================================
const Step5Documents = ({ formData, updateFormData, nextStep, prevStep }) => {
  const [documents, setDocuments] = useState(formData.documents || [])
  const [dragActive, setDragActive] = useState(false)

  const handleFiles = (files) => {
    const newDocs = Array.from(files).map((file, index) => ({
      id: Date.now() + index,
      name: file.name,
      size: file.size,
      type: file.type.includes('image') ? 'image' : 'document'
    }))
    const updatedDocs = [...documents, ...newDocs]
    setDocuments(updatedDocs)
    updateFormData('documents', updatedDocs)
  }

  const removeDocument = (id) => {
    const updatedDocs = documents.filter(d => d.id !== id)
    setDocuments(updatedDocs)
    updateFormData('documents', updatedDocs)
  }

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
  }

  const addFakeDocument = (type) => {
    const fakeDoc = {
      id: Date.now(),
      name: type === 'image' ? `photo_terrain_${documents.length + 1}.jpg` : `document_${documents.length + 1}.pdf`,
      size: Math.floor(Math.random() * 5000000) + 500000,
      type: type
    }
    const updatedDocs = [...documents, fakeDoc]
    setDocuments(updatedDocs)
    updateFormData('documents', updatedDocs)
  }

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-8">
      <div className="text-center mb-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center justify-center w-20 h-20 bg-forest-100 rounded-full mb-6"
        >
          <Upload className="text-forest-600" size={40} />
        </motion.div>
        <h1 className="font-display font-bold text-3xl md:text-4xl text-gray-900 mb-4">Documents & Photos</h1>
        <p className="text-lg text-gray-600 max-w-xl mx-auto">
          Ajoutez des photos de votre terrain et tout document utile (certificat d'urbanisme, plan...).
        </p>
        <p className="text-sm text-copper-600 mt-2">Cette étape est optionnelle</p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`border-dashed rounded-3xl p-12 text-center transition-all duration-300 ${
          dragActive ? 'border-forest-500 bg-forest-50 border-3' : 'border-gray-300 bg-white hover:border-forest-400 hover:bg-forest-50/50 border-3'
        }`}
        style={{ borderWidth: '3px' }}
        onDragOver={(e) => { e.preventDefault(); setDragActive(true) }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => { e.preventDefault(); setDragActive(false); handleFiles(e.dataTransfer.files) }}
      >
        <div className="w-16 h-16 bg-forest-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <Upload className="text-forest-600" size={32} />
        </div>
        <h3 className="font-display font-semibold text-xl text-gray-900 mb-2">Glissez vos fichiers ici</h3>
        <p className="text-gray-500 mb-6">ou cliquez pour sélectionner</p>
        <div className="flex flex-wrap justify-center gap-4">
          <button
            onClick={() => addFakeDocument('image')}
            className="flex items-center space-x-2 px-6 py-3 bg-forest-700 text-white rounded-full font-medium hover:bg-forest-600 transition-colors"
          >
            <Image size={18} />
            <span>Ajouter une photo</span>
          </button>
          <button
            onClick={() => addFakeDocument('document')}
            className="flex items-center space-x-2 px-6 py-3 bg-white border-2 border-forest-700 text-forest-700 rounded-full font-medium hover:bg-forest-50 transition-colors"
          >
            <FileText size={18} />
            <span>Ajouter un document</span>
          </button>
        </div>
        <p className="text-sm text-gray-400 mt-6">Formats acceptés : JPG, PNG, PDF • Max 10 MB par fichier</p>
      </motion.div>

      {documents.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-8 space-y-3">
          <h3 className="font-semibold text-gray-900 mb-4">Fichiers ajoutés ({documents.length})</h3>
          {documents.map((doc, index) => (
            <motion.div
              key={doc.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className="flex items-center justify-between p-4 bg-white rounded-xl border border-gray-200 shadow-sm"
            >
              <div className="flex items-center space-x-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${doc.type === 'image' ? 'bg-blue-100' : 'bg-orange-100'}`}>
                  {doc.type === 'image' ? <Image className="text-blue-600" size={24} /> : <FileText className="text-orange-600" size={24} />}
                </div>
                <div>
                  <p className="font-medium text-gray-900">{doc.name}</p>
                  <p className="text-sm text-gray-500">{formatFileSize(doc.size)}</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <CheckCircle className="text-green-500" size={20} />
                <button onClick={() => removeDocument(doc.id)} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                  <X size={18} />
                </button>
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="mt-8 p-6 bg-copper-50 rounded-2xl border border-copper-100">
        <h3 className="font-semibold text-copper-800 mb-3">📸 Documents utiles</h3>
        <ul className="text-copper-700 text-sm space-y-2">
          <li>• Photos du terrain (vues d'ensemble, accès, limites)</li>
          <li>• Certificat d'urbanisme (si disponible)</li>
          <li>• Plan cadastral ou de bornage</li>
          <li>• Tout document relatif aux servitudes</li>
        </ul>
      </motion.div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="mt-10 flex justify-between">
        <button onClick={prevStep} className="flex items-center space-x-2 px-6 py-3 rounded-full font-semibold text-gray-600 hover:bg-gray-100 transition-colors">
          <ArrowLeft size={20} />
          <span>Retour</span>
        </button>
        <button
          onClick={nextStep}
          className="flex items-center space-x-2 px-8 py-4 rounded-full font-semibold text-lg bg-forest-700 text-white hover:bg-forest-600 shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
        >
          <span>{documents.length > 0 ? 'Continuer' : 'Passer cette étape'}</span>
          <ArrowRight size={20} />
        </button>
      </motion.div>
    </div>
  )
}

// ============================================================================
// STEP 6 - CONTACT
// ============================================================================
const Step6Contact = ({ formData, updateFormData, nextStep, prevStep }) => {
  const [contact, setContact] = useState(formData.contact || {
    nom: '',
    prenom: '',
    email: '',
    telephone: '',
    profil: '',
    nomAgence: '',
    rgpdConsent: false
  })
  const [errors, setErrors] = useState({})

  const updateContact = (field, value) => {
    const newContact = { ...contact, [field]: value }
    setContact(newContact)
    updateFormData('contact', newContact)
    if (errors[field]) setErrors({ ...errors, [field]: '' })
  }

  const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  const validatePhone = (phone) => /^[0-9]{10}$/.test(phone.replace(/\s/g, ''))

  const validate = () => {
    const newErrors = {}
    if (!contact.profil) newErrors.profil = 'Veuillez sélectionner votre profil'
    if (!contact.nom.trim()) newErrors.nom = 'Le nom est requis'
    if (!contact.prenom.trim()) newErrors.prenom = 'Le prénom est requis'
    if (!contact.email.trim()) newErrors.email = "L'email est requis"
    else if (!validateEmail(contact.email)) newErrors.email = 'Email invalide'
    if (!contact.telephone.trim()) newErrors.telephone = 'Le téléphone est requis'
    else if (!validatePhone(contact.telephone)) newErrors.telephone = 'Format invalide (10 chiffres)'
    if (!contact.rgpdConsent) newErrors.rgpdConsent = 'Vous devez accepter la politique de confidentialité'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleContinue = () => {
    if (validate()) nextStep()
  }

  const InputField = ({ icon: Icon, label, field, type = 'text', placeholder }) => (
    <div className="space-y-2">
      <label className="flex items-center space-x-2 text-gray-700 font-medium">
        <Icon size={18} className="text-forest-600" />
        <span>{label}</span>
      </label>
      <input
        type={type}
        value={contact[field]}
        onChange={(e) => updateContact(field, e.target.value)}
        placeholder={placeholder}
        className={`w-full px-5 py-4 bg-white border-2 rounded-xl focus:outline-none transition-colors ${
          errors[field] ? 'border-red-300 focus:border-red-500' : 'border-gray-200 focus:border-forest-500'
        }`}
      />
      {errors[field] && <p className="text-red-500 text-sm flex items-center space-x-1"><span>⚠️</span><span>{errors[field]}</span></p>}
    </div>
  )

  return (
    <div className="max-w-3xl mx-auto px-4 md:px-8">
      <div className="text-center mb-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center justify-center w-20 h-20 bg-forest-100 rounded-full mb-6"
        >
          <User className="text-forest-600" size={40} />
        </motion.div>
        <h1 className="font-display font-bold text-3xl md:text-4xl text-dark-green mb-4">Vos coordonnées</h1>
        <p className="text-lg text-gray-600 max-w-xl mx-auto">
          Pour finaliser votre demande d'estimation, nous avons besoin de vos informations de contact.
        </p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-3xl shadow-xl border border-gray-200 p-8 md:p-10 space-y-6"
      >
        <div className="space-y-2">
          <label className="flex items-center space-x-2 text-gray-700 font-medium">
            <Users size={18} className="text-forest-600" />
            <span>Vous êtes *</span>
          </label>
          <select
            value={contact.profil}
            onChange={(e) => updateContact('profil', e.target.value)}
            className={`w-full px-5 py-4 bg-white border-2 rounded-xl focus:outline-none transition-colors appearance-none cursor-pointer ${
              errors.profil ? 'border-red-300 focus:border-red-500' : 'border-gray-200 focus:border-forest-500'
            }`}
          >
            <option value="">Sélectionnez votre profil</option>
            <option value="proprietaire">Je suis le propriétaire du terrain</option>
            <option value="agent">Je suis un agent/mandataire immobilier ayant le terrain sous mandat</option>
          </select>
          {errors.profil && <p className="text-red-500 text-sm flex items-center space-x-1"><span>⚠️</span><span>{errors.profil}</span></p>}
        </div>

        {contact.profil === 'agent' && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="space-y-2">
            <label className="flex items-center space-x-2 text-gray-700 font-medium">
              <Building size={18} className="text-copper-600" />
              <span>Nom de l'agence <span className="text-gray-400">(optionnel)</span></span>
            </label>
            <input
              type="text"
              value={contact.nomAgence}
              onChange={(e) => updateContact('nomAgence', e.target.value)}
              placeholder="Nom de votre agence immobilière"
              className="w-full px-5 py-4 bg-white border-2 border-gray-200 rounded-xl focus:outline-none focus:border-forest-500 transition-colors"
            />
          </motion.div>
        )}

        <div className="grid md:grid-cols-2 gap-6">
          <InputField icon={User} label="Nom" field="nom" placeholder="Dupont" />
          <InputField icon={User} label="Prénom" field="prenom" placeholder="Jean" />
        </div>
        <InputField icon={Mail} label="Email" field="email" type="email" placeholder="jean.dupont@exemple.fr" />
        <InputField icon={Phone} label="Téléphone" field="telephone" type="tel" placeholder="06 12 34 56 78" />

        <div className="pt-4">
          <label className="flex items-start space-x-3 cursor-pointer">
            <input
              type="checkbox"
              checked={contact.rgpdConsent}
              onChange={(e) => updateContact('rgpdConsent', e.target.checked)}
              className="mt-1 w-5 h-5 text-forest-600 border-gray-300 rounded focus:ring-forest-500"
            />
            <div className="flex-1">
              <span className="text-gray-700">
                J'accepte d'être contacté par JeLotis concernant ma demande d'estimation et je reconnais avoir pris connaissance de la{' '}
                <a href="#" className="text-forest-600 hover:text-forest-700 underline">politique de confidentialité</a>. *
              </span>
              {errors.rgpdConsent && <p className="text-red-500 text-sm mt-2 flex items-center space-x-1"><span>⚠️</span><span>{errors.rgpdConsent}</span></p>}
            </div>
          </label>
        </div>

        <div className="flex items-center space-x-3 p-4 bg-forest-50 rounded-xl border border-forest-100">
          <Shield className="text-forest-600 flex-shrink-0" size={24} />
          <p className="text-sm text-forest-700"><strong>Vos données sont sécurisées.</strong> Nous ne les partagerons jamais avec des tiers.</p>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="mt-10 flex justify-between">
        <button onClick={prevStep} className="flex items-center space-x-2 px-6 py-3 rounded-full font-semibold text-gray-600 hover:bg-gray-100 transition-colors">
          <ArrowLeft size={20} />
          <span>Retour</span>
        </button>
        <button
          onClick={handleContinue}
          className="flex items-center space-x-2 px-8 py-4 rounded-full font-semibold text-lg bg-forest-700 text-white hover:bg-forest-600 shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
        >
          <span>Continuer</span>
          <ArrowRight size={20} />
        </button>
      </motion.div>
    </div>
  )
}

// ============================================================================
// STEP 7 - SUMMARY
// ============================================================================
const Step7Summary = ({ formData, nextStep, prevStep, goToStep }) => {
  const { address, parcelles, surfaceTotale, projet, documents, contact } = formData
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState(null)

  const handleSubmit = async () => {
    setIsSubmitting(true)
    setError(null)
    try {
      // Simulation d'envoi (2 secondes)
      await new Promise(resolve => setTimeout(resolve, 2000))
      nextStep()
    } catch (err) {
      console.error('Error submitting form:', err)
      setError("Une erreur est survenue lors de l'envoi. Veuillez réessayer.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const SummarySection = ({ title, icon: Icon, children, editStep }) => (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-forest-100 rounded-xl flex items-center justify-center">
            <Icon className="text-forest-600" size={20} />
          </div>
          <h3 className="font-display font-semibold text-lg text-gray-900">{title}</h3>
        </div>
        <button onClick={() => goToStep(editStep)} className="flex items-center space-x-1 text-sm text-forest-600 hover:text-forest-700 font-medium">
          <Edit size={16} />
          <span>Modifier</span>
        </button>
      </div>
      <div className="space-y-3">{children}</div>
    </div>
  )

  const InfoRow = ({ label, value }) => (
    <div className="flex justify-between py-2 border-b border-gray-100 last:border-0">
      <span className="text-gray-600">{label}</span>
      <span className="font-semibold text-gray-900">{value}</span>
    </div>
  )

  const displayParcelles = parcelles?.length > 0 ? parcelles : [
    { id: 1, section: "AB", numero: "0123", surface: 850 },
    { id: 2, section: "AB", numero: "0124", surface: 620 },
    { id: 3, section: "AB", numero: "0125", surface: 1200 },
  ]

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-8">
      <div className="text-center mb-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center justify-center w-20 h-20 bg-copper-100 rounded-full mb-6"
        >
          <FileText className="text-copper-600" size={40} />
        </motion.div>
        <h1 className="font-display font-bold text-3xl md:text-4xl text-gray-900 mb-4">Récapitulatif de votre demande</h1>
        <p className="text-lg text-gray-600 max-w-xl mx-auto">Vérifiez les informations avant d'envoyer votre demande d'estimation.</p>
      </div>

      {error && (
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8 p-4 bg-red-50 border border-red-200 rounded-2xl flex items-center space-x-3">
          <AlertCircle className="text-red-500 flex-shrink-0" size={24} />
          <p className="text-red-700">{error}</p>
        </motion.div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        <SummarySection title="Localisation" icon={MapPin} editStep={1}>
          <p className="text-gray-700 font-medium">{address?.label || "123 Rue de la République, 69001 Lyon"}</p>
        </SummarySection>

        <SummarySection title="Surface totale" icon={Maximize} editStep={3}>
          <div className="text-center py-4">
            <div className="font-display font-bold text-4xl text-copper-600 mb-2">{surfaceTotale || 2670} m²</div>
            <p className="text-gray-600">{displayParcelles.length} parcelle{displayParcelles.length > 1 ? 's' : ''} sélectionnée{displayParcelles.length > 1 ? 's' : ''}</p>
          </div>
        </SummarySection>

        <SummarySection title="Parcelles cadastrales" icon={Maximize} editStep={2}>
          {displayParcelles.map((parcelle) => (
            <InfoRow key={parcelle.id} label={`${parcelle.section} ${parcelle.numero}`} value={`${parcelle.surface} m²`} />
          ))}
        </SummarySection>

        <SummarySection title="Informations projet" icon={FileText} editStep={4}>
          <InfoRow label="Topographie" value={projet?.topographie || "Plat"} />
          <InfoRow label="Type de bien" value={projet?.typeBien || "Terrain nu"} />
          <InfoRow label="Viabilisation" value={projet?.viabilisation || "Partielle"} />
          <InfoRow label="Accès" value={projet?.acces || "Direct"} />
          {projet?.description && (
            <div className="pt-3 border-t border-gray-200">
              <p className="text-sm text-gray-600 italic">{projet.description}</p>
            </div>
          )}
        </SummarySection>

        <SummarySection title="Documents" icon={Upload} editStep={5}>
          {documents?.length > 0 ? (
            documents.map((doc) => (
              <div key={doc.id} className="flex items-center space-x-2 text-sm">
                <FileText size={16} className="text-gray-400" />
                <span className="text-gray-700">{doc.name}</span>
              </div>
            ))
          ) : (
            <p className="text-gray-500 text-sm">Aucun document ajouté</p>
          )}
        </SummarySection>

        <SummarySection title="Vos coordonnées" icon={User} editStep={6}>
          <InfoRow label="Nom" value={`${contact?.prenom || "Jean"} ${contact?.nom || "Dupont"}`} />
          <InfoRow label="Email" value={contact?.email || "jean.dupont@exemple.fr"} />
          <InfoRow label="Téléphone" value={contact?.telephone || "06 12 34 56 78"} />
        </SummarySection>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="mt-8 p-6 bg-forest-50 rounded-2xl border border-forest-200"
      >
        <h3 className="font-semibold text-forest-800 mb-2">📋 Prochaines étapes</h3>
        <ul className="text-forest-700 space-y-2">
          <li>✓ Notre équipe analysera votre dossier sous 48h</li>
          <li>✓ Vous recevrez une estimation détaillée par email</li>
          <li>✓ Un expert vous contactera pour discuter des options</li>
        </ul>
      </motion.div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="mt-10 flex justify-between">
        <button
          onClick={prevStep}
          disabled={isSubmitting}
          className="flex items-center space-x-2 px-6 py-3 rounded-full font-semibold text-gray-600 hover:bg-gray-100 transition-colors disabled:opacity-50"
        >
          <ArrowLeft size={20} />
          <span>Retour</span>
        </button>
        <button
          onClick={handleSubmit}
          disabled={isSubmitting}
          className={`flex items-center space-x-2 px-8 py-4 rounded-full font-semibold text-lg transition-all duration-300 ${
            isSubmitting ? 'bg-gray-400 cursor-not-allowed' : 'bg-copper-500 text-white hover:bg-copper-600 shadow-lg hover:shadow-xl hover:-translate-y-1'
          }`}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="animate-spin" size={20} />
              <span>Envoi en cours...</span>
            </>
          ) : (
            <>
              <Send size={20} />
              <span>Envoyer ma demande</span>
            </>
          )}
        </button>
      </motion.div>
    </div>
  )
}

// ============================================================================
// STEP 8 - SUCCESS
// ============================================================================
const Step8Success = ({ formData }) => {
  const { contact } = formData
  const dossierNumber = `JEL-${Date.now().toString().slice(-6)}`

  return (
    <div className="max-w-3xl mx-auto px-4 md:px-8 text-center">
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", duration: 0.8 }} className="mb-8">
        <div className="inline-flex items-center justify-center w-32 h-32 bg-green-100 rounded-full mb-6">
          <CheckCircle className="text-green-600" size={80} />
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <h1 className="font-display font-bold text-4xl md:text-5xl text-gray-900 mb-4">Demande envoyée avec succès ! 🎉</h1>
        <p className="text-xl text-gray-600 mb-8">Merci {contact?.prenom || "Jean"}, votre demande d'estimation a bien été enregistrée.</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-gradient-to-br from-forest-700 to-forest-800 rounded-3xl p-8 text-white mb-8"
      >
        <p className="text-forest-200 mb-2">Numéro de dossier</p>
        <p className="font-display font-bold text-4xl mb-4">{dossierNumber}</p>
        <p className="text-forest-100">Conservez ce numéro pour suivre votre demande</p>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} className="grid md:grid-cols-3 gap-6 mb-12">
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200">
          <div className="w-12 h-12 bg-copper-100 rounded-xl flex items-center justify-center mx-auto mb-4">
            <Mail className="text-copper-600" size={24} />
          </div>
          <h3 className="font-semibold text-gray-900 mb-2">Email de confirmation</h3>
          <p className="text-sm text-gray-600">Vous recevrez un récapitulatif à l'adresse {contact?.email || "jean@exemple.fr"}</p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200">
          <div className="w-12 h-12 bg-forest-100 rounded-xl flex items-center justify-center mx-auto mb-4">
            <Phone className="text-forest-600" size={24} />
          </div>
          <h3 className="font-semibold text-gray-900 mb-2">Contact sous 48h</h3>
          <p className="text-sm text-gray-600">Un expert vous contactera pour analyser votre projet</p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200">
          <div className="w-12 h-12 bg-copper-100 rounded-xl flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="text-copper-600" size={24} />
          </div>
          <h3 className="font-semibold text-gray-900 mb-2">Estimation détaillée</h3>
          <p className="text-sm text-gray-600">Vous recevrez votre estimation personnalisée par email</p>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.9 }}
        className="bg-forest-50 rounded-2xl p-8 mb-10 border border-forest-100"
      >
        <h3 className="font-display font-semibold text-xl text-gray-900 mb-4">Que se passe-t-il maintenant ?</h3>
        <div className="text-left max-w-xl mx-auto space-y-4">
          <div className="flex items-start space-x-3">
            <div className="w-8 h-8 bg-forest-600 text-white rounded-full flex items-center justify-center flex-shrink-0 font-bold">1</div>
            <div>
              <p className="font-medium text-gray-900">Analyse de votre dossier</p>
              <p className="text-sm text-gray-600">Nos experts étudient votre terrain et le règlement d'urbanisme local</p>
            </div>
          </div>
          <div className="flex items-start space-x-3">
            <div className="w-8 h-8 bg-forest-600 text-white rounded-full flex items-center justify-center flex-shrink-0 font-bold">2</div>
            <div>
              <p className="font-medium text-gray-900">Estimation personnalisée</p>
              <p className="text-sm text-gray-600">Vous recevez un rapport détaillé avec les options de division possibles</p>
            </div>
          </div>
          <div className="flex items-start space-x-3">
            <div className="w-8 h-8 bg-forest-600 text-white rounded-full flex items-center justify-center flex-shrink-0 font-bold">3</div>
            <div>
              <p className="font-medium text-gray-900">Rendez-vous téléphonique</p>
              <p className="text-sm text-gray-600">Un expert vous appelle pour répondre à vos questions</p>
            </div>
          </div>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1 }} className="flex flex-col sm:flex-row gap-4 justify-center">
        <button
          onClick={() => window.location.reload()}
          className="flex items-center justify-center space-x-2 px-8 py-4 bg-forest-700 text-white rounded-full font-semibold hover:bg-forest-600 shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
        >
          <Home size={20} />
          <span>Nouvelle estimation</span>
        </button>
      </motion.div>
    </div>
  )
}

// ============================================================================
// MAIN WIZARD COMPONENT
// ============================================================================
const EstimationWizard = () => {
  const [currentStep, setCurrentStep] = useState(1)
  const [formData, setFormData] = useState({
    address: null,
    parcelles: [],
    surfaceTotale: 0,
    projet: {
      topographie: '',
      typeBien: '',
      viabilisation: '',
      acces: '',
      description: ''
    },
    documents: [],
    contact: {
      nom: '',
      prenom: '',
      email: '',
      telephone: '',
      profil: '',
      nomAgence: '',
      rgpdConsent: false
    }
  })

  const totalSteps = 8

  const nextStep = () => {
    if (currentStep < totalSteps) setCurrentStep(currentStep + 1)
  }

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1)
  }

  const goToStep = (step) => {
    if (step >= 1 && step <= totalSteps) setCurrentStep(step)
  }

  const updateFormData = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const renderStep = () => {
    const props = { formData, updateFormData, nextStep, prevStep, goToStep }
    switch (currentStep) {
      case 1: return <Step1Address {...props} />
      case 2: return <Step2Map {...props} />
      case 3: return <Step3Recap {...props} />
      case 4: return <Step4Project {...props} />
      case 5: return <Step5Documents {...props} />
      case 6: return <Step6Contact {...props} />
      case 7: return <Step7Summary {...props} />
      case 8: return <Step8Success {...props} />
      default: return <Step1Address {...props} />
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-forest-50 via-white to-cream">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-forest-700 rounded-xl flex items-center justify-center">
                <span className="text-white font-display font-bold text-xl">J</span>
              </div>
              <span className="font-display font-bold text-2xl text-forest-700">JeLotis</span>
            </div>

            {/* Progress indicator */}
            <div className="hidden md:block">
              <StepProgress currentStep={currentStep} totalSteps={totalSteps} />
            </div>

            {/* Close button */}
            <button
              onClick={() => window.location.reload()}
              className="flex items-center space-x-2 text-gray-500 hover:text-forest-700 transition-colors"
            >
              <span className="hidden sm:inline text-sm font-medium">Quitter</span>
              <div className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors">
                <X size={20} />
              </div>
            </button>
          </div>

          {/* Mobile progress */}
          <div className="md:hidden mt-4">
            <StepProgress currentStep={currentStep} totalSteps={totalSteps} />
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="pt-28 md:pt-24 pb-8 min-h-screen">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="h-full"
          >
            {renderStep()}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  )
}

export default EstimationWizard
