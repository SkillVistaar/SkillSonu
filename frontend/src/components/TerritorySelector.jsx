import { MapPin, ChevronRight } from 'lucide-react'
import {
  ALL_STATES,
  getDistrictsForState,
  getBlocksForDistrict,
} from '../data/territoryData'

/**
 * Progressive, on-demand Territory Selector:
 * State / UT -> District (appears on State select) -> Local Block (appears on District select)
 */
export default function TerritorySelector({ value = {}, onChange }) {
  const { state = '', district = '', block = '' } = value || {}

  const districts = getDistrictsForState(state)
  const blocks = getBlocksForDistrict(state, district)

  const handleStateChange = (nextState) => {
    onChange({ state: nextState, district: '', block: '' })
  }

  const handleDistrictChange = (nextDistrict) => {
    onChange({ state, district: nextDistrict, block: '' })
  }

  const handleBlockChange = (nextBlock) => {
    onChange({ state, district, block: nextBlock })
  }

  return (
    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
      <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-700">
        <MapPin className="w-3.5 h-3.5 text-blue-600" />
        <span>Territory Selection</span>
      </div>

      {/* 1. State / UT */}
      <div>
        <label className="block text-xs font-medium text-slate-600 mb-1">
          State / Union Territory
        </label>
        <select
          value={state}
          onChange={(e) => handleStateChange(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="">Select State / UT</option>
          {ALL_STATES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      {/* 2. District — appears only when State is selected */}
      {state && (
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            District ({districts.length})
          </label>
          <select
            value={district}
            onChange={(e) => handleDistrictChange(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">Select District</option>
            {districts.map((dist) => (
              <option key={dist} value={dist}>
                {dist}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* 3. Local Block — appears only when District is selected */}
      {state && district && (
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Local Block / Taluka ({blocks.length})
          </label>
          <select
            value={block}
            onChange={(e) => handleBlockChange(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">Select Local Block</option>
            {blocks.map((blk) => (
              <option key={blk} value={blk}>
                {blk}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Organized Territory Path Preview */}
      {state && (
        <div className="pt-1 flex flex-wrap items-center gap-1 text-[11px] font-medium text-blue-700">
          <span className="px-2 py-0.5 rounded-md bg-blue-50 border border-blue-200/80">
            {state}
          </span>
          {district && (
            <>
              <ChevronRight className="w-3 h-3 text-slate-400" />
              <span className="px-2 py-0.5 rounded-md bg-blue-50 border border-blue-200/80">
                {district}
              </span>
            </>
          )}
          {block && (
            <>
              <ChevronRight className="w-3 h-3 text-slate-400" />
              <span className="px-2 py-0.5 rounded-md bg-blue-600 text-white">
                {block}
              </span>
            </>
          )}
        </div>
      )}
    </div>
  )
}

