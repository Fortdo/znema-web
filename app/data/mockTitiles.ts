export type Title = {
    id: string;
    name: string;
    category: string;
    description: string;
    thumbnailUrl: string;
    videoUrl: string;
};

export const TITLES: Title[] = [
    {
        id: '1',
        name: 'Sample Movie 1',
        category: 'Action',
        description: 'Test1',
        thumbnailUrl:
            'https://images.pexels.com/photos/799137/pexels-photo-799137.jpeg?auto=compress&cs=tinysrgb&w=800',
        videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    },
    {
        id: '2',
        name: 'Sample Movie 2',
        category: 'Drama',
        description: 'Test2',
        thumbnailUrl:
            'https://images.pexels.com/photos/6898859/pexels-photo-6898859.jpeg?auto=compress&cs=tinysrgb&w=800',
        videoUrl: 'https://www.w3schools.com/html/movie.mp4',
    },
    {
        id: '3',
        name: 'Sample Series 1',
        category: 'Series',
        description: 'Test3',
        thumbnailUrl:
            'https://images.pexels.com/photos/799155/pexels-photo-799155.jpeg?auto=compress&cs=tinysrgb&w=800',
        videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    },
]