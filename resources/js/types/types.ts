export type Types = {
    category: Category;
    brand: Brand;
};



export type Category = {
    id: number;
    name: string;
    description: string | null;
    status: boolean;
}


export type Brand = {
    id: number;
    name: string;
    description: string | null;
    status: boolean;
}
