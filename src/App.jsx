import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { triggerHaptic } from './utils/haptics';
import { AdminLoginModal } from './components/AdminLoginModal';
import { AdminPortal } from './components/AdminPortal';
import { CityDirectoryModal } from './components/CityDirectoryModal';
import { useCityRoute } from './hooks/useCityRoute';
import { updateCitySEO, restoreHomepageSEO } from './services/seoService';
import { getNearbyCities, createCitySlug } from './data/usCitiesData';
import { SAMPLE_MARKETS } from './data/sampleMarkets';
import { lookupBroadbandAvailability, detectUserLocation, getDisplayCityName } from './services/broadbandLookupService';
import { getNearbyRadiusCities } from './data/usCitiesRadiusData';
import { 
  getStoredCatalog, 
  saveCatalog, 
  resetCatalogToDefault, 
  getStoredPhoneNumber, 
  saveStoredPhoneNumber,
  getStoredGoogleApiKey,
  saveStoredGoogleApiKey,
  getStoredDefaultLocation,
  saveStoredDefaultLocation,
  getStoredTopPicks,
  saveStoredTopPicks,
  DEFAULT_PHONE_NUMBER
} from './services/catalogService';
import { LegalPage } from './components/LegalPages';
import { WidgetExperience } from './components/WidgetExperience';
import { trackVisitorPageView } from './services/visitorAnalytics';

export function App() {
  // Observe route renders without changing navigation or sending duplicate views.
  useEffect(() => { trackVisitorPageView(); });
  const initialLoc = getStoredDefaultLocation();
  const [activeTab, setActiveTab] = useState('qualifier');
  const hostname = typeof window !== 'undefined' ? window.location.hostname.toLowerCase() : '';
  const currentPath = typeof window !== 'undefined' ? window.location.pathname.toLowerCase().replace(/\/$/, '') : '';
  const isPromoHost = hostname === 'promo.hometechdealer.com';
  const isPaidInternetLocalRoute = currentPath === '/internet/local';
  const legalPageType = currentPath === '/terms'
    ? 'terms'
    : currentPath === '/privacy'
      ? 'privacy'
      : currentPath === '/disclaimers'
        ? 'disclaimers'
        : null;
  const isStandaloneRoute = isPaidInternetLocalRoute || Boolean(legalPageType);

  // Detect if we are on the dedicated Lead Funnel landing page (FB Ads)
  const isLeadFunnelRoute = typeof window !== 'undefined' && 
    (isPromoHost || window.location.pathname.toLowerCase().includes('/check-availability') || window.location.pathname.toLowerCase().includes('/lead'));
  const [catalog, setCatalog] = useState(getStoredCatalog);
  const [topPicks, setTopPicks] = useState(getStoredTopPicks);
  const [phoneNumber, setPhoneNumber] = useState(getStoredPhoneNumber);
  const [googleApiKey, setGoogleApiKey] = useState(getStoredGoogleApiKey);
  const [defaultLocation, setDefaultLocation] = useState(initialLoc);
  const [selectedMarket, setSelectedMarket] = useState(null);
  const [currentAddress, setCurrentAddress] = useState('');
  const [isAddressQualified, setIsAddressQualified] = useState(false);
  const [activeProviderIds, setActiveProviderIds] = useState(null);
  const [lookupSource, setLookupSource] = useState('Local Provider Network');
  const [isSearching, setIsSearching] = useState(false);
  const [detectedLocation, setDetectedLocation] = useState(null);
  const addressSearchRevision = useRef(0);
  const [cityName, setCityName] = useState('');

  // Admin Tool State
  const [isAdminLoginOpen, setIsAdminLoginOpen] = useState(false);
  const [isAdminPortalOpen, setIsAdminPortalOpen] = useState(false);
  const [isCityDirectoryOpen, setIsCityDirectoryOpen] = useState(false);

  // Dynamic nearby radius cities (populated purely from geolocation or state data)
  const [nearbyCities, setNearbyCities] = useState([]);

  const [comparisonCart, setComparisonCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSpeedQuizOpen, setIsSpeedQuizOpen] = useState(false);
  const [speedFilterOverride, setSpeedFilterOverride] = useState(null);

  const [callToOrderState, setCallToOrderState] = useState({
    isOpen: false,
    plan: null,
    address: ''
  });

  // Programmatic SEO (pSEO) Dynamic City & 44k ZIP Resolver Callback
  const handleCityResolved = useCallback((cityData) => {
    if (isPaidInternetLocalRoute) return;
    if (!cityData) {
      setCityName('');
      setSelectedMarket(null);
      setCurrentAddress('');
      setIsAddressQualified(false);
      setActiveProviderIds(null);
      setDetectedLocation(null);
      setNearbyCities([]);
      restoreHomepageSEO();
      return;
    }
    setCityName(cityData.cityName);
    // Keep currentAddress empty so search bar shows inviting placeholder instead of pre-filled address
    setCurrentAddress('');
    setIsAddressQualified(false);
    setActiveProviderIds(cityData.serviceableProviderIds);
    setLookupSource('Local Provider Network');

    // Update selected market
    setSelectedMarket({
      id: cityData.id,
      city: cityData.cityName,
      state: cityData.state,
      zip: cityData.zip,
      street: cityData.street,
      serviceableProviderIds: cityData.serviceableProviderIds
    });

    // Update nearby cities in that state
    const nearby = getNearbyCities(cityData.cityName, cityData.state);
    setNearbyCities((nearby || []).map(c => {
      const [ci, st] = c.split(',');
      return { city: ci.trim(), state: st ? st.trim() : cityData.state };
    }));
    // Synchronize dynamic SEO metadata & JSON-LD schema
    updateCitySEO(cityData, phoneNumber);
  }, [phoneNumber, isPaidInternetLocalRoute]);

  const { currentCityData, navigateToCity, navigateToDetectedLocation } = useCityRoute(handleCityResolved, { disabled: isStandaloneRoute });

  // Secret Admin Portal Trigger (Ctrl+Shift+X or Ctrl+Shift+A or Cmd+Shift+X)
  useEffect(() => {
    const handleSecretKey = (e) => {
      const isControl = e.ctrlKey || e.metaKey;
      const isShift = e.shiftKey;
      const keyLower = (e.key || '').toLowerCase();
      const isXorA = keyLower === 'x' || keyLower === 'a' || e.code === 'KeyX' || e.code === 'KeyA';

      if (isControl && isShift && isXorA) {
        e.preventDefault();
        setIsAdminLoginOpen(true);
      }
    };
    window.addEventListener('keydown', handleSecretKey);
    return () => window.removeEventListener('keydown', handleSecretKey);
  }, []);

  // Dynamic Phone Routing (Prepared for future Call Tracking/Ringba/Retreaver)
  const routedPhoneNumber = useMemo(() => {
    // If you ever want to track which pages generate the most revenue,
    // you can swap out these variables with real tracking numbers.
    // For now, they all safely default to your main global phoneNumber.
    
    // if (currentCityData?.routeType === 'provider') return '(844) 555-0001';
    // if (currentCityData?.routeType === 'tech') return '(844) 555-0002';
    // if (currentCityData?.routeType === 'compare') return '(844) 555-0003';
    // if (currentCityData?.routeType === 'state') return '(844) 555-0004';
    
    return phoneNumber;
  }, [currentCityData, phoneNumber]);

  // Synchronize SEO if phone number changes in admin
  useEffect(() => {
    if (currentCityData) {
      updateCitySEO(currentCityData, routedPhoneNumber);
    }
  }, [routedPhoneNumber, currentCityData]);

  // IP location is only a suggestion for a fresh homepage visit, never a direct link.
  useEffect(() => {
    if (isPromoHost || isStandaloneRoute) return;
    const startingUrl = window.location.href;
    const startingRevision = addressSearchRevision.current;
    const path = window.location.pathname.replace(/\/$/, '') || '/';
    const query = new URLSearchParams(window.location.search);
    if (!['/', '/internet'].includes(path) || ['city', 'state', 'zip', 'market'].some(key => query.has(key))) return;
    let cancelled = false;
    const abandon = () => { cancelled = true; };
    window.addEventListener('popstate', abandon);
    detectUserLocation().then(geo => {
      // Ignore late results after an address search, navigation, or browser Back.
      if (cancelled || addressSearchRevision.current !== startingRevision || window.location.href !== startingUrl || !geo) return;
      navigateToDetectedLocation(geo);
      setDetectedLocation(geo);
      if (Number.isFinite(geo.latitude) && Number.isFinite(geo.longitude)) {
        setNearbyCities(getNearbyRadiusCities(geo.latitude, geo.longitude, geo.city, 6));
      }
    });
    return () => {
      cancelled = true;
      window.removeEventListener('popstate', abandon);
    };
  }, [isPromoHost, isStandaloneRoute, navigateToDetectedLocation]);

  // Execute live address lookup for ANY US address or zip code
  const handlePerformAddressSearch = async (addressQuery, isUserInitiated = true) => {
    if (!addressQuery || !addressQuery.trim()) return;
    addressSearchRevision.current += 1;
    setIsSearching(true);
    try {
      const result = await lookupBroadbandAvailability(addressQuery);
      setActiveProviderIds(result.serviceableProviderIds);
      setLookupSource(result.source);
      if (isUserInitiated) {
        setCurrentAddress(result.address || addressQuery);
        setIsAddressQualified(true);
      }
      
      const clean = getDisplayCityName(result.city, result.state);
      if (clean) {
        setCityName(clean);
      }

      // Update nearby radius cities if coordinates available
      if (result.latitude && result.longitude) {
        const nearby = getNearbyRadiusCities(result.latitude, result.longitude, result.city || clean, 6);
        if (nearby && nearby.length > 0) {
          setNearbyCities(nearby);
        }
      }

      // If the address search identified a valid city and state, synchronize canonical pSEO route and metadata
      if (result.city && result.state) {
        const stateCode = result.state.toUpperCase();
        const citySlug = createCitySlug(result.city);
        const cleanUrl = result.zip 
          ? `/internet/${stateCode.toLowerCase()}/${citySlug}/${result.zip}`
          : `/internet/${stateCode.toLowerCase()}/${citySlug}`;
        
        if (typeof window !== 'undefined' && window.location.pathname !== cleanUrl) {
          window.history.pushState({ canonicalPath: cleanUrl }, '', cleanUrl);
        }
        updateCitySEO({
          cityName: result.city,
          state: stateCode,
          zip: result.zip,
          id: citySlug,
          canonicalPath: cleanUrl,
          city: `${result.city}, ${stateCode}`
        }, phoneNumber);
      }

      const matchingMarket = SAMPLE_MARKETS.find(m => m.city.toLowerCase() === (result.city || '').toLowerCase());
      if (matchingMarket) {
        setSelectedMarket(matchingMarket);
      } else {
        setSelectedMarket({
          id: 'custom-location',
          city: clean,
          state: result.state,
          street: result.address,
          zip: result.zip,
          serviceableProviderIds: result.serviceableProviderIds
        });
      }
    } catch (err) {
      console.warn('Address lookup error:', err);
    } finally {
      setIsSearching(false);
    }
  };

  // Handle clicking a nearby radius city
  const handleSelectNearbyCity = (nearbyCity) => {
    navigateToCity(nearbyCity.city, nearbyCity.state, null, true);
  };

  // Clear address and return to city browsing state
  const handleClearAddress = () => {
    setCurrentAddress('');
    setIsAddressQualified(false);
  };

  // Handle quick sample market select
  const handleMarketSelect = (market) => {
    setSelectedMarket(market);
    const addr = `${market.street}, ${market.city} ${market.zip}`;
    setCurrentAddress(addr);
    setIsAddressQualified(true);
    setActiveProviderIds(market.serviceableProviderIds);
    setLookupSource('Local Provider Network');
  };

  // Toggle plan in comparison cart (max 3)
  const handleToggleCartPlan = (plan) => {
    setComparisonCart(prev => {
      const exists = prev.some(item => item.id === plan.id);
      if (exists) {
        triggerHaptic('medium');
        return prev.filter(item => item.id !== plan.id);
      } else {
        triggerHaptic('success');
        if (prev.length >= 3) {
          return [...prev.slice(1), plan];
        }
        return [...prev, plan];
      }
    });
  };

  const handleRemoveCartPlan = (planId) => {
    setComparisonCart(prev => prev.filter(p => p.id !== planId));
  };

  const handleClearCart = () => {
    setComparisonCart([]);
  };

  const handleOpenCallToOrder = (plan, address) => {
    setCallToOrderState({
      isOpen: true,
      plan: plan,
      address: address || currentAddress
    });
  };

  const handleCloseCallToOrder = () => {
    setCallToOrderState(prev => ({ ...prev, isOpen: false }));
  };

  const handleApplySpeedFilter = (tier) => {
    setActiveTab('qualifier');
    setSpeedFilterOverride(tier);
    const element = document.getElementById('plans-marketplace');
    if (element) element.scrollIntoView({ behavior: 'smooth' });
  };

  // Admin: Save updated catalog to storage and cascade across UI
  const handleSaveCatalog = (newCatalog) => {
    saveCatalog(newCatalog);
    setCatalog(newCatalog);

    // Sync comparison cart with updated prices & perks
    setComparisonCart(prev => prev.map(cartPlan => {
      const provider = newCatalog.find(p => p.id === cartPlan.providerId);
      const updatedPlan = provider?.plans?.find(p => p.id === cartPlan.id);
      if (updatedPlan) {
        return {
          ...cartPlan,
          ...updatedPlan,
          providerName: provider.name
        };
      }
      return cartPlan;
    }));
  };

  // Admin: Save updated phone number to storage
  const handleSavePhoneNumber = (newPhone) => {
    if (newPhone && newPhone.trim()) {
      saveStoredPhoneNumber(newPhone.trim());
      setPhoneNumber(DEFAULT_PHONE_NUMBER);
    }
  };

  // Admin: Save updated Google Maps API key
  const handleSaveGoogleApiKey = (newKey) => {
    if (newKey && newKey.trim()) {
      saveStoredGoogleApiKey(newKey.trim());
      setGoogleApiKey(newKey.trim());
    }
  };

  // Admin: Save default base location
  const handleSaveDefaultLocation = (newLoc) => {
    saveStoredDefaultLocation(newLoc);
    setDefaultLocation(newLoc);
    if (newLoc.city) {
      setCityName(newLoc.city);
    }
    if (newLoc.address) {
      setCurrentAddress(newLoc.address);
    }
  };

  // Admin: Reset catalog to factory defaults
  const handleResetCatalog = () => {
    const defaultCat = resetCatalogToDefault();
    setCatalog(defaultCat);
    return defaultCat;
  };

  return (
    <>
      {legalPageType ? <LegalPage page={legalPageType} /> : (
        <WidgetExperience
          routeData={currentCityData}
          isPaidLocal={isPaidInternetLocalRoute}
          cityName={cityName}
          state={selectedMarket?.state || currentCityData?.state || ''}
          zip={selectedMarket?.zip || currentCityData?.zip || ''}
          onNavigateCity={(path) => navigateToCity(path, null, null, true)}
          onOpenCityDirectory={() => setIsCityDirectoryOpen(true)}
        />
      )}
      {/* Admin Authentication Login Modal */}
      <AdminLoginModal
        isOpen={isAdminLoginOpen}
        onClose={() => setIsAdminLoginOpen(false)}
      />

      {/* Backend Admin Management Portal */}
      <AdminPortal
        isOpen={isAdminPortalOpen}
        onClose={() => setIsAdminPortalOpen(false)}
        catalog={catalog}
        onSaveCatalog={handleSaveCatalog}
        onResetCatalog={handleResetCatalog}
        phoneNumber={phoneNumber}
        onSavePhoneNumber={handleSavePhoneNumber}
        googleApiKey={googleApiKey}
        onSaveGoogleApiKey={handleSaveGoogleApiKey}
        defaultLocation={defaultLocation}
        onSaveDefaultLocation={handleSaveDefaultLocation}
        topPicks={topPicks}
        onSaveTopPicks={(newPicks) => {
          saveStoredTopPicks(newPicks);
          setTopPicks(newPicks);
        }}
      />


      <CityDirectoryModal
        isOpen={isCityDirectoryOpen}
        onClose={() => setIsCityDirectoryOpen(false)}
        onSelectCity={(path) => navigateToCity(path, null, null, true)}
        currentCityName={cityName}
      />
    </>
  );
}

export default App;
