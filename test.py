def print_unique_words(filename):
    try:
        # Open and read the file
        with open(filename, 'r') as file:
            # Read the entire file and convert to lowercase
            text = file.read().lower()
            
            # Split into words and clean them
            words = text.split()
            clean_words = set()  # Using a set to store unique words
            
            # Process each word
            for word in words:
                # Remove punctuation from word
                word = word.strip('.,!?()[]{}":;')
                if word:  # Only add non-empty strings
                    word = word[0].upper() + word[1:].lower()
                    clean_words.add(word)
            
            # Convert set to sorted list and print
            unique_words = sorted(clean_words)
            print("\nUnique words in alphabetical order:")
            print("-" * 40)
            for word in unique_words:
                print(word)
                
    except FileNotFoundError:
        print(f"Error: Could not find file '{filename}'")
    except Exception as e:
        print(f"An error occurred: {str(e)}")

def main():
    filename = input("Enter the name of the file to process: ")
    print_unique_words(filename)

if __name__ == "__main__":
    main()