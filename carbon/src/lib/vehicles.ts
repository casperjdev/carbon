interface UniqueMake {
    MakeId: number;
    MakeName: string;
}
interface MotoModelsInfo{
    Make_ID: number
    Make_Name: string
    Model_ID: number
    Model_Name:	string
}

export async function getAllMotoMakes(): Promise<UniqueMake[]> {
    try {
        const url = 'https://vpic.nhtsa.dot.gov/api/vehicles/GetMakesForVehicleType/moto?format=json';
        const apiResponse = await fetch(url);
        if (!apiResponse.ok) {
            throw new Error(`Request failed. Response status: ${apiResponse.status}`);
        }
        const data = await apiResponse.json();
        const resultData = data.Results;
        const makeData: UniqueMake[] = []
        for(const item of resultData){
            const {MakeId, MakeName} = item
            makeData.push({MakeId, MakeName})
        }
        return makeData;
        
    } catch (err) {
        console.error("Failed to fetch moto makes data", err);
        throw err;
    }
}

export async function getAllByMakeNameYear(makeName: string, makeYear?: number): Promise<MotoModelsInfo[]> {
    try{  
        let baseUrl = `https://vpic.nhtsa.dot.gov/api/vehicles/getmodelsformakeyear/make/${makeName}`;
        if (makeYear) {
            baseUrl += `/modelyear/${makeYear}`;
        }
        baseUrl += `/vehicleType/moto`;
        const params = new URLSearchParams({
            format: 'json'
        });
        const url = `${baseUrl}?${params.toString()}`;
        const apiResponse = await fetch(url);
        if (!apiResponse.ok) {
            throw new Error(`Request failed. Response status: ${apiResponse.status}`);
        }
        const data = await apiResponse.json();
        const resultData = data.Results;
        const modelData: MotoModelsInfo[] = []
        for(const item of resultData){
            const {Make_ID, Make_Name, Model_ID, Model_Name} = item
            modelData.push({Make_ID, Make_Name, Model_ID, Model_Name})
        }
        return modelData

    } catch (err) {
        console.error("Failed to fetch all models by make data", err);
        throw err;
    }
    
}
export async function getSpecsByMakeModelYear(makeName: string, modelName?: string, makeYear?: number){
    const apiKey = process.env.NEXT_PUBLIC_APININJA_API_KEY
    try{
        const baseUrl = 'https://api.api-ninjas.com/v1/motorcycles'
        const params = new URLSearchParams()
        params.append('make', makeName)

        if (modelName) params.append('model', modelName)
        if (makeYear) params.append('year', makeYear.toString())
        if (!apiKey) throw new Error("API key is missing. Please set the NEXT_PUBLIC_APININJA_API_KEY environment variable.");

        const url = `${baseUrl}?${params.toString()}`
        const apiResponse = await fetch(url, {
            method: 'GET',
            headers: {
                'X-Api-Key': apiKey,
                'Content-Type': 'application/json'
            }
        });
        if (!apiResponse.ok) {
            throw new Error(`Request failed. Response status: ${apiResponse.status}`);
        }
        const data = await apiResponse.json();
        return data
    } catch (err){
        console.error("Failed to fetch specs data", err)
        throw err
    }

}
