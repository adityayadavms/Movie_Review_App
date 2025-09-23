import { Client, Databases, ID, Query, Models } from "react-native-appwrite";


const DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_DATABASE_ID!;
const TABLE_ID = process.env.EXPO_PUBLIC_APPWRITE_TABLE_ID!;

const client = new Client()
  .setEndpoint(process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT!)
  .setProject(process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID!);

const databases = new Databases(client);

interface Movie {
  id: string;
  title: string;
  poster_path?: string;
}


interface TrendingMovie extends Models.Document {
  searchTerm: string;
  movie_id: string;
  title: string;
  count: number;
  poster_url?: string;
}


interface TrendingMovie {
  $id: string;
  $collectionId: string;
  $databaseId: string;
  $createdAt: string;
  $updatedAt: string;
  $permissions: string[];
  searchTerm: string;
  movie_id: string;
  title: string;
  count: number;
  poster_url?: string;
}

function isTrendingMovie(doc: any): doc is TrendingMovie {
  return (
    doc &&
    typeof doc.searchTerm === 'string' &&
    typeof doc.movie_id === 'string' &&
    typeof doc.title === 'string' &&
    typeof doc.count === 'number'
  );
}

export const updateSearchCount = async (query: string, movie: Movie) => {
  try {
    const result = await databases.listDocuments(DATABASE_ID, TABLE_ID, [
      Query.equal("searchTerm", query),
    ]);

    if (result.documents.length > 0) {
      const existingRecord = result.documents[0];
      await databases.updateDocument(
        DATABASE_ID,
        TABLE_ID,
        existingRecord.$id,
        {
          count: (existingRecord.count || 0) + 1,
        }
      );
    } else {
      await databases.createDocument(DATABASE_ID, TABLE_ID, ID.unique(), {
        searchTerm: query,
        movie_id: movie.id,
        title: movie.title,
        count: 1,
        poster_url: movie.poster_path ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` : null,
      });
    }
  } catch (error) {
    console.error("Error updating search count:", error);
    throw error;
  }
};

export const getTrendingMovies = async (): Promise<TrendingMovie[] | undefined> => {
  try {
    const result = await databases.listDocuments(DATABASE_ID, TABLE_ID, [
      Query.limit(5),
      Query.orderDesc("count"),
    ]);

    // SAFE APPROACH 1: Type assertion with validation
    const trendingMovies = result.documents.map(doc => ({
      $id: doc.$id,
      $collectionId: doc.$collectionId,
      $databaseId: doc.$databaseId,
      $createdAt: doc.$createdAt,
      $updatedAt: doc.$updatedAt,
      $permissions: doc.$permissions,
      searchTerm: doc.searchTerm as string,
      movie_id: doc.movie_id as string,
      title: doc.title as string,
      count: doc.count as number,
      poster_url: doc.poster_url as string | undefined,
    }));

    return trendingMovies as TrendingMovie[];

   

  } catch (error) {
    console.error("Error fetching trending movies:", error);
    return undefined;
  }
};


export const getTrendingMoviesSafe = async (): Promise<TrendingMovie[]> => {
  try {
    const result = await databases.listDocuments(DATABASE_ID, TABLE_ID, [
      Query.limit(5),
      Query.orderDesc("count"),
    ]);

    return result.documents.map(doc => ({
      $id: doc.$id,
      $collectionId: doc.$collectionId,
      $databaseId: doc.$databaseId,
      $createdAt: doc.$createdAt,
      $updatedAt: doc.$updatedAt,
      $permissions: doc.$permissions,
      searchTerm: String(doc.searchTerm),
      movie_id: String(doc.movie_id),
      title: String(doc.title),
      count: Number(doc.count),
      poster_url: doc.poster_url ? String(doc.poster_url) : undefined,
    })) as TrendingMovie[];
  } catch (error) {
    console.error("Error fetching trending movies:", error);
    return [];
  }
};