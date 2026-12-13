import React, {useEffect, useState} from 'react';
import {createCitySlug} from '../data/usCitiesData';
import {directoryGroups,hasPublishedStateHub} from '../services/marketDirectory';

// Uses the existing location-link area and styling. The build emits the same
// anchor destinations in initial HTML; this request restores them after React mounts.
export function PublishedMarketLinks({routeData}) {
  const state=routeData?.state?.toLowerCase();
  const stateCode=state && state!=='usa' ? state : '';
  const [directory,setDirectory]=useState({state:'',cities:[]});
  useEffect(()=>{
    if(!stateCode)return;
    const controller=new AbortController();
    fetch(`/market-directory/${stateCode}.json`,{signal:controller.signal})
      .then(response=>{if(!response.ok)throw new Error('Directory unavailable');return response.json();})
      .then(cities=>{if(!controller.signal.aborted&&Array.isArray(cities))setDirectory({state:stateCode,cities});})
      .catch(()=>{});
    return()=>controller.abort();
  },[stateCode]);
  if(!stateCode)return null;
  const hasHub=hasPublishedStateHub(stateCode);
  const citySlug=hasHub&&['city','provider'].includes(routeData.routeType)?createCitySlug(routeData.cityName):'';
  const groups=directoryGroups(directory.state===stateCode?directory.cities:[],citySlug);
  if(!groups.length)return null;
  return <details className="mt-4">
    <summary className="cursor-pointer py-3 font-semibold">{citySlug?`Browse published ZIP guides for ${routeData.cityName}`:`Browse published city and ZIP guides for ${routeData.stateName||stateCode.toUpperCase()}`}</summary>
    {groups.map(group=><div key={group.label} className="mt-4">
      {!citySlug&&<h3 className="font-semibold">{group.label}</h3>}
      {group.cities.map(city=><div key={city.slug} className="mt-3">
        {city.path?<a href={city.path}>{city.label} city guide</a>:<strong>{city.label}</strong>}
        <div className="flex flex-wrap gap-3 mt-2">{city.zips.map(zip=><a key={zip.path} href={zip.path}>{city.label} ZIP {zip.label}</a>)}</div>
      </div>)}
    </div>)}
  </details>;
}
