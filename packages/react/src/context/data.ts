import { createContext, useContext } from 'react'
import { SYW_DATA_DEFAULT } from 'syw-common/constants/data'
import type { MediaData } from 'syw-common/types/data'

const DataContext = createContext<MediaData>({
	src: null,
	alt: null,
	caption: null,
	byline: null,
	...SYW_DATA_DEFAULT,
})

const useDataContext = () => useContext(DataContext)

export { DataContext, useDataContext }