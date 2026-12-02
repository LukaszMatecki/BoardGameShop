import { ref, watch } from "vue"
export const language=ref(localStorage.getItem("planszowo-language")||localStorage.getItem("planszarnia-language")||"pl")
const dictionary={
  "Product Catalog": {
    "pl": "Katalog gier",
    "en": "Game catalogue"
  },
  "Showing": {
    "pl": "Wyświetlono",
    "en": "Showing"
  },
  "results": {
    "pl": "wyników",
    "en": "results"
  },
  "result": {
    "pl": "wynik",
    "en": "result"
  },
  "Sort by:": {
    "pl": "Sortuj według:",
    "en": "Sort by:"
  },
  "Best Match": {
    "pl": "Trafność",
    "en": "Best match"
  },
  "Price: Low to High": {
    "pl": "Cena: od najniższej",
    "en": "Price: low to high"
  },
  "Price: High to Low": {
    "pl": "Cena: od najwyższej",
    "en": "Price: high to low"
  },
  "Categories": {
    "pl": "Kategorie",
    "en": "Categories"
  },
  "Categories:": {
    "pl": "Kategorie:",
    "en": "Categories:"
  },
  "Tags": {
    "pl": "Tagi",
    "en": "Tags"
  },
  "Tags:": {
    "pl": "Tagi:",
    "en": "Tags:"
  },
  "Price Range": {
    "pl": "Zakres cen",
    "en": "Price range"
  },
  "Search": {
    "pl": "Szukaj",
    "en": "Search"
  },
  "Min": {
    "pl": "Min",
    "en": "Min"
  },
  "Max": {
    "pl": "Maks",
    "en": "Max"
  },
  "Loading catalog...": {
    "pl": "Ładowanie katalogu…",
    "en": "Loading catalogue…"
  },
  "Search games or designers...": {
    "pl": "Szukaj gier lub projektantów...",
    "en": "Search games or designers..."
  },
  "No products match your criteria": {
    "pl": "Nie znaleziono gier spełniających kryteria",
    "en": "No games match your filters"
  },
  "Try clearing some filters or searching for something else.": {
    "pl": "Zmień filtry lub wyszukaj inną grę.",
    "en": "Try changing the filters or searching for another game."
  },
  "Clear all filters": {
    "pl": "Wyczyść wszystkie filtry",
    "en": "Clear all filters"
  },
  "Product": {
    "pl": "Gra",
    "en": "Product"
  },
  "Designed by": {
    "pl": "Projektant",
    "en": "Designed by"
  },
  "Designer": {
    "pl": "Projektant",
    "en": "Designer"
  },
  "Product Name": {
    "pl": "Nazwa gry",
    "en": "Game title"
  },
  "Show the Product": {
    "pl": "Pokaż grę",
    "en": "Show game"
  },
  "Hide product": {
    "pl": "Ukryj grę",
    "en": "Hide game"
  },
  "Description": {
    "pl": "Opis",
    "en": "Description"
  },
  "Additional Info": {
    "pl": "Informacje dodatkowe",
    "en": "Additional information"
  },
  "Reviews": {
    "pl": "Opinie",
    "en": "Reviews"
  },
  "Related Games": {
    "pl": "Podobne gry",
    "en": "Related games"
  },
  "Podobne gry": {
    "pl": "Podobne gry",
    "en": "Related games"
  },
  "Poznaj grę": {
    "pl": "Poznaj grę",
    "en": "About the game"
  },
  "W skrócie": {
    "pl": "W skrócie",
    "en": "At a glance"
  },
  "Głosy graczy": {
    "pl": "Głosy graczy",
    "en": "Players’ voices"
  },
  "Dostępność": {
    "pl": "Dostępność",
    "en": "Availability"
  },
  "Brak tagów": {
    "pl": "Brak tagów",
    "en": "No tags"
  },
  "No related products for this item.": {
    "pl": "Nie znaleziono podobnych gier.",
    "en": "No similar games found."
  },
  "Loading product...": {
    "pl": "Wczytywanie gry…",
    "en": "Loading game…"
  },
  "Dodaj do koszyka": {
    "pl": "Dodaj do koszyka",
    "en": "Add to cart"
  },
  "Add to cart": {
    "pl": "Dodaj do koszyka",
    "en": "Add to cart"
  },
  "Dodaj swoją opinię": {
    "pl": "Dodaj swoją opinię",
    "en": "Write a review"
  },
  "Twoja ocena": {
    "pl": "Twoja ocena",
    "en": "Your rating"
  },
  "Wybierz ocenę od 1 do 5": {
    "pl": "Wybierz ocenę od 1 do 5",
    "en": "Choose a rating from 1 to 5"
  },
  "Zaloguj się, aby dodać ocenę i opinię.": {
    "pl": "Zaloguj się, aby dodać ocenę i opinię.",
    "en": "Sign in to leave a rating and review."
  },
  "Jeszcze nie ma opinii": {
    "pl": "Jeszcze nie ma opinii",
    "en": "No reviews yet"
  },
  "Bądź pierwszą osobą, która oceni tę grę.": {
    "pl": "Bądź pierwszą osobą, która oceni tę grę.",
    "en": "Be the first to rate this game."
  },
  "Brak ocen": {
    "pl": "Brak ocen",
    "en": "No ratings"
  },
  "Usuń z ulubionych": {
    "pl": "Usuń z ulubionych",
    "en": "Remove from favourites"
  },
  "Dodaj do ulubionych": {
    "pl": "Dodaj do ulubionych",
    "en": "Add to favourites"
  },
  "Product removed from wishlist!": {
    "pl": "Usunięto grę z ulubionych.",
    "en": "Game removed from favourites."
  },
  "Product added to wishlist!": {
    "pl": "Dodano grę do ulubionych.",
    "en": "Game added to favourites."
  },
  "Zaloguj się, aby dodać grę do ulubionych.": {
    "pl": "Zaloguj się, aby dodać grę do ulubionych.",
    "en": "Sign in to add a game to favourites."
  },
  "Usunięto grę z ulubionych.": {
    "pl": "Usunięto grę z ulubionych.",
    "en": "Game removed from favourites."
  },
  "Dodano grę do ulubionych.": {
    "pl": "Dodano grę do ulubionych.",
    "en": "Game added to favourites."
  },
  "Nie masz jeszcze ulubionych gier": {
    "pl": "Nie masz jeszcze ulubionych gier",
    "en": "You don’t have any favourite games yet"
  },
  "Dodaj gry do ulubionych, aby łatwo do nich wrócić.": {
    "pl": "Dodaj gry do ulubionych, aby łatwo do nich wrócić.",
    "en": "Add games to your favourites to find them here."
  },
  "Ładowanie ulubionych…": {
    "pl": "Ładowanie ulubionych…",
    "en": "Loading favourites…"
  },
  "Home": {
    "pl": "Start",
    "en": "Home"
  },
  "Start": {
    "pl": "Start",
    "en": "Home"
  },
  "Profil": {
    "pl": "Profil",
    "en": "Profile"
  },
  "Ulubione": {
    "pl": "Ulubione",
    "en": "Favourites"
  },
  "Koszyk": {
    "pl": "Koszyk",
    "en": "Cart"
  },
  "Szukaj gry": {
    "pl": "Szukaj gry",
    "en": "Search for a game"
  },
  "Szukaj gry lub projektanta": {
    "pl": "Szukaj gry lub projektanta",
    "en": "Search for a game or designer"
  },
  "Podpowiedzi": {
    "pl": "Podpowiedzi",
    "en": "Suggestions"
  },
  "Brak pasujących gier.": {
    "pl": "Brak pasujących gier.",
    "en": "No matching games."
  },
  "Pokaż wyniki w katalogu": {
    "pl": "Pokaż wyniki w katalogu",
    "en": "Show results in catalogue"
  },
  "Wczytuję podpowiedzi…": {
    "pl": "Wczytuję podpowiedzi…",
    "en": "Loading suggestions…"
  },
  "Kontakt": {
    "pl": "Kontakt",
    "en": "Contact"
  },
  "Nawigacja główna": {
    "pl": "Nawigacja główna",
    "en": "Main navigation"
  },
  "Obsługa sklepu": {
    "pl": "Obsługa sklepu",
    "en": "Shop support"
  },
  "Moje konto": {
    "pl": "Moje konto",
    "en": "My account"
  },
  "Promocje": {
    "pl": "Promocje",
    "en": "Offers"
  },
  "Zwroty i kontakt": {
    "pl": "Zwroty i kontakt",
    "en": "Returns and contact"
  },
  "Planszowo": {
    "pl": "Planszowo",
    "en": "Planszowo"
  },
  "sklep z planszówkami": {
    "pl": "sklep z planszówkami",
    "en": "board game shop"
  },
  "Na dobry początek": {
    "pl": "Na dobry początek",
    "en": "A good place to start"
  },
  "Poznaj wybrane gry": {
    "pl": "Poznaj wybrane gry",
    "en": "Discover selected games"
  },
  "Cały katalog": {
    "pl": "Cały katalog",
    "en": "Full catalogue"
  },
  "Katalog gier": {
    "pl": "Katalog gier",
    "en": "Game catalogue"
  },
  "Gry w promocji": {
    "pl": "Gry w promocji",
    "en": "Games on sale"
  },
  "Otwórz katalog": {
    "pl": "Otwórz katalog",
    "en": "Browse the catalogue"
  },
  "Wybrane okazje": {
    "pl": "Wybrane okazje",
    "en": "Featured deals"
  },
  "Wróć do katalogu i sprawdź dostępne tytuły.": {
    "pl": "Wróć do katalogu i sprawdź dostępne tytuły.",
    "en": "Return to the catalogue to browse games."
  },
  "Strona nie istnieje.": {
    "pl": "Strona nie istnieje.",
    "en": "Page not found."
  },
  "Gramy?": {
    "pl": "Gramy?",
    "en": "Ready to play?"
  },
  "Zbierz ekipę.": {
    "pl": "Zbierz ekipę.",
    "en": "Gather your friends."
  },
  "Add Product": {
    "pl": "Dodaj grę",
    "en": "Add game"
  },
  "Add New Product": {
    "pl": "Dodaj nową grę",
    "en": "Add new game"
  },
  "Add New Tag": {
    "pl": "Dodaj nowy tag",
    "en": "Add new tag"
  },
  "Admin Dashboard": {
    "pl": "Panel administratora",
    "en": "Admin dashboard"
  },
  "Already have an Account?": {
    "pl": "Masz już konto?",
    "en": "Already have an account?"
  },
  "Back": {
    "pl": "Wróć",
    "en": "Back"
  },
  "Cancel": {
    "pl": "Anuluj",
    "en": "Cancel"
  },
  "Cart Totals": {
    "pl": "Podsumowanie koszyka",
    "en": "Cart summary"
  },
  "Change Password": {
    "pl": "Zmień hasło",
    "en": "Change password"
  },
  "Continue Shopping": {
    "pl": "Kontynuuj zakupy",
    "en": "Continue shopping"
  },
  "Continue to Payment": {
    "pl": "Przejdź do płatności",
    "en": "Continue to payment"
  },
  "Create your account below.": {
    "pl": "Utwórz konto, wypełniając formularz.",
    "en": "Create your account below."
  },
  "Current Password": {
    "pl": "Obecne hasło",
    "en": "Current password"
  },
  "Dashboard": {
    "pl": "Pulpit",
    "en": "Dashboard"
  },
  "Delete": {
    "pl": "Usuń",
    "en": "Delete"
  },
  "Delivery Method": {
    "pl": "Metoda dostawy",
    "en": "Delivery method"
  },
  "Delivery address:": {
    "pl": "Adres dostawy:",
    "en": "Delivery address:"
  },
  "Delivery method:": {
    "pl": "Metoda dostawy:",
    "en": "Delivery method:"
  },
  "Discount Codes": {
    "pl": "Kody rabatowe",
    "en": "Discount codes"
  },
  "Edit": {
    "pl": "Edytuj",
    "en": "Edit"
  },
  "Edit Profile": {
    "pl": "Edytuj profil",
    "en": "Edit profile"
  },
  "Email": {
    "pl": "E-mail",
    "en": "Email"
  },
  "Email Address": {
    "pl": "Adres e-mail",
    "en": "Email address"
  },
  "First Name": {
    "pl": "Imię",
    "en": "First name"
  },
  "Forgot Password": {
    "pl": "Nie pamiętasz hasła?",
    "en": "Forgot password"
  },
  "Last Name": {
    "pl": "Nazwisko",
    "en": "Last name"
  },
  "My Account": {
    "pl": "Moje konto",
    "en": "My account"
  },
  "My Discount Codes": {
    "pl": "Moje kody rabatowe",
    "en": "My discount codes"
  },
  "No addresses saved yet.": {
    "pl": "Nie zapisano jeszcze żadnych adresów.",
    "en": "No addresses saved yet."
  },
  "No reviews found.": {
    "pl": "Nie znaleziono opinii.",
    "en": "No reviews found."
  },
  "Old Password": {
    "pl": "Stare hasło",
    "en": "Old password"
  },
  "New Password": {
    "pl": "Nowe hasło",
    "en": "New password"
  },
  "Order History": {
    "pl": "Historia zamówień",
    "en": "Order history"
  },
  "Order Management": {
    "pl": "Zarządzanie zamówieniami",
    "en": "Order management"
  },
  "Order Summary": {
    "pl": "Podsumowanie zamówienia",
    "en": "Order summary"
  },
  "Ordered Products": {
    "pl": "Zamówione gry",
    "en": "Ordered games"
  },
  "Payment Method": {
    "pl": "Metoda płatności",
    "en": "Payment method"
  },
  "Personal Information": {
    "pl": "Dane osobowe",
    "en": "Personal information"
  },
  "Phone Number": {
    "pl": "Numer telefonu",
    "en": "Phone number"
  },
  "Please select a payment method to continue.": {
    "pl": "Wybierz metodę płatności, aby kontynuować.",
    "en": "Choose a payment method to continue."
  },
  "Proceed to Checkout": {
    "pl": "Przejdź do kasy",
    "en": "Proceed to checkout"
  },
  "Quantity": {
    "pl": "Liczba sztuk",
    "en": "Quantity"
  },
  "Register": {
    "pl": "Zarejestruj się",
    "en": "Register"
  },
  "Report an Issue": {
    "pl": "Zgłoś problem",
    "en": "Report a problem"
  },
  "Reset Password": {
    "pl": "Zresetuj hasło",
    "en": "Reset password"
  },
  "Saved Addresses": {
    "pl": "Zapisane adresy",
    "en": "Saved addresses"
  },
  "Security": {
    "pl": "Bezpieczeństwo",
    "en": "Security"
  },
  "Selected Product": {
    "pl": "Wybrana gra",
    "en": "Selected game"
  },
  "Send Message": {
    "pl": "Wyślij wiadomość",
    "en": "Send message"
  },
  "Shipping Address": {
    "pl": "Adres dostawy",
    "en": "Shipping address"
  },
  "Shipping Cost:": {
    "pl": "Koszt dostawy:",
    "en": "Shipping cost:"
  },
  "Shopping Cart": {
    "pl": "Koszyk",
    "en": "Shopping cart"
  },
  "Sign In": {
    "pl": "Zaloguj się",
    "en": "Sign in"
  },
  "Sign Out": {
    "pl": "Wyloguj się",
    "en": "Sign out"
  },
  "Start Shopping": {
    "pl": "Rozpocznij zakupy",
    "en": "Start shopping"
  },
  "Task Management": {
    "pl": "Zarządzanie zadaniami",
    "en": "Task management"
  },
  "Thank you for your order!": {
    "pl": "Dziękujemy za zamówienie!",
    "en": "Thank you for your order!"
  },
  "Total": {
    "pl": "Suma",
    "en": "Total"
  },
  "Total Amount": {
    "pl": "Łączna kwota",
    "en": "Total amount"
  },
  "Total Paid:": {
    "pl": "Zapłacono:",
    "en": "Total paid:"
  },
  "Total to Pay:": {
    "pl": "Do zapłaty:",
    "en": "Total to pay:"
  },
  "User Management": {
    "pl": "Zarządzanie użytkownikami",
    "en": "User management"
  },
  "Your cart is empty": {
    "pl": "Twój koszyk jest pusty",
    "en": "Your cart is empty"
  },
  "Your order number is:": {
    "pl": "Numer Twojego zamówienia:",
    "en": "Your order number is:"
  },
  "Apartment No.": {
    "pl": "Numer lokalu",
    "en": "Apartment number"
  },
  "Building No.": {
    "pl": "Numer budynku",
    "en": "Building number"
  },
  "City": {
    "pl": "Miasto",
    "en": "City"
  },
  "Street": {
    "pl": "Ulica",
    "en": "Street"
  },
  "Postal Code": {
    "pl": "Kod pocztowy",
    "en": "Postal code"
  },
  "First Name is required": {
    "pl": "Imię jest wymagane",
    "en": "First name is required"
  },
  "Last Name is required": {
    "pl": "Nazwisko jest wymagane",
    "en": "Last name is required"
  },
  "Optional": {
    "pl": "Opcjonalne",
    "en": "Optional"
  },
  "Password": {
    "pl": "Hasło",
    "en": "Password"
  },
  "Confirm Password": {
    "pl": "Potwierdź hasło",
    "en": "Confirm password"
  },
  "Confirm New Password": {
    "pl": "Potwierdź nowe hasło",
    "en": "Confirm new password"
  },
  "Username": {
    "pl": "Nazwa użytkownika",
    "en": "Username"
  },
  "Call Us": {
    "pl": "Zadzwoń do nas",
    "en": "Call us"
  },
  "Our Address": {
    "pl": "Nasz adres",
    "en": "Our address"
  },
  "Email Us": {
    "pl": "Napisz do nas",
    "en": "Email us"
  },
  "Please fill in all fields.": {
    "pl": "Uzupełnij wszystkie pola.",
    "en": "Please fill in all fields."
  },
  "Your message has been sent successfully!": {
    "pl": "Wiadomość została wysłana.",
    "en": "Your message has been sent successfully."
  },
  "Availability": { "pl": "Dostępność", "en": "Availability" },
  "Informacje o grze": { "pl": "Informacje o grze", "en": "Game information" },
  "Opis tej gry nie został jeszcze dodany.": { "pl": "Opis tej gry nie został jeszcze dodany.", "en": "A description has not been added yet." },
  "Description has not been added yet.": { "pl": "Opis tej gry nie został jeszcze dodany.", "en": "A description has not been added yet." },
  "Language": {
    "pl": "Język",
    "en": "Language"
  },
  "Strategiczne": {
    "pl": "Strategiczne",
    "en": "Strategy"
  },
  "Kooperacyjne": {
    "pl": "Kooperacyjne",
    "en": "Cooperative"
  },
  "Przygodowe": {
    "pl": "Przygodowe",
    "en": "Adventure"
  },
  "Historyczne": {
    "pl": "Historyczne",
    "en": "Historical"
  },
  "Rodzinne": {
    "pl": "Rodzinne",
    "en": "Family"
  },
  "Polski projektant": {
    "pl": "Polski projektant",
    "en": "Polish designer"
  },
  "Polski wydawca": {
    "pl": "Polski wydawca",
    "en": "Polish publisher"
  },
  "PRL": {
    "pl": "PRL",
    "en": "Communist-era Poland"
  },
  "Postapokalipsa": {
    "pl": "Postapokalipsa",
    "en": "Post-apocalyptic"
  },
  "Przetrwanie": {
    "pl": "Przetrwanie",
    "en": "Survival"
  },
  "Dedukcja": {
    "pl": "Dedukcja",
    "en": "Deduction"
  },
  "Science fiction": {
    "pl": "Science fiction",
    "en": "Science fiction"
  },
  "Fantasy": {
    "pl": "Fantasy",
    "en": "Fantasy"
  },
  "Ekonomiczna": {
    "pl": "Ekonomiczna",
    "en": "Economic"
  },
  "Negocjacyjna": {
    "pl": "Negocjacyjna",
    "en": "Negotiation"
  },
  "Handel": {
    "pl": "Handel",
    "en": "Trading"
  },
  "Rozwój": {
    "pl": "Rozwój",
    "en": "Development"
  },
  "Wyobraźnia": {
    "pl": "Wyobraźnia",
    "en": "Imagination"
  },
  "Skojarzenia": {
    "pl": "Skojarzenia",
    "en": "Word association"
  },
  "Abstrakcyjna": {
    "pl": "Abstrakcyjna",
    "en": "Abstract"
  },
  "Trasy kolejowe": {
    "pl": "Trasy kolejowe",
    "en": "Rail routes"
  },
  "Imprezowa": {
    "pl": "Imprezowa",
    "en": "Party"
  },
  "Słowna": {
    "pl": "Słowna",
    "en": "Word game"
  },
  "Kryminalna": {
    "pl": "Kryminalna",
    "en": "Crime"
  },
  "Taktyczna": {
    "pl": "Taktyczna",
    "en": "Tactical"
  },
  "Karciana": {
    "pl": "Karciana",
    "en": "Card game"
  },
  "Cywilizacyjna": {
    "pl": "Cywilizacyjna",
    "en": "Civilization"
  },
  "Szybka": {
    "pl": "Szybka",
    "en": "Quick"
  },
  "Spostrzegawczość": {
    "pl": "Spostrzegawczość",
    "en": "Observation"
  },
  "Mitologia": {
    "pl": "Mitologia",
    "en": "Mythology"
  },
  "Kampania": {
    "pl": "Kampania",
    "en": "Campaign"
  },
  "Kafelki": {
    "pl": "Kafelki",
    "en": "Tile placement"
  },
  "Apt No. (optional)": {
    "pl": "Nr lokalu (opcjonalnie)",
    "en": "Apt. no. (optional)"
  },
  "Card number": {
    "pl": "Numer karty",
    "en": "Card number"
  },
  "Enter current password": {
    "pl": "Wpisz obecne hasło",
    "en": "Enter current password"
  },
  "Enter first name": {
    "pl": "Wpisz imię",
    "en": "Enter first name"
  },
  "Enter last name": {
    "pl": "Wpisz nazwisko",
    "en": "Enter last name"
  },
  "Enter new password": {
    "pl": "Wpisz nowe hasło",
    "en": "Enter new password"
  },
  "Enter phone number": {
    "pl": "Wpisz numer telefonu",
    "en": "Enter phone number"
  },
  "Enter product name": {
    "pl": "Wpisz nazwę gry",
    "en": "Enter game title"
  },
  "Search designer...": {
    "pl": "Szukaj projektanta...",
    "en": "Search for a designer..."
  },
  "Your Email": {
    "pl": "Twój e-mail",
    "en": "Your email"
  },
  "Your Message": {
    "pl": "Twoja wiadomość",
    "en": "Your message"
  },
  "Your Name": {
    "pl": "Twoje imię",
    "en": "Your name"
  },
  "Empty": {
    "pl": "Puste",
    "en": "Empty"
  },
  "Preview": {
    "pl": "Podgląd",
    "en": "Preview"
  },
  "Could not load order details.": {
    "pl": "Nie udało się wczytać szczegółów zamówienia.",
    "en": "Could not load order details."
  },
  "Failed to load addresses.": {
    "pl": "Nie udało się wczytać adresów.",
    "en": "Could not load addresses."
  },
  "Failed to load orders.": {
    "pl": "Nie udało się wczytać zamówień.",
    "en": "Could not load orders."
  },
  "Failed to load discount codes.": {
    "pl": "Nie udało się wczytać kodów rabatowych.",
    "en": "Could not load discount codes."
  },
  "Address updated successfully!": {
    "pl": "Adres został zaktualizowany.",
    "en": "Address updated."
  },
  "Address added successfully!": {
    "pl": "Adres został dodany.",
    "en": "Address added."
  },
  "Error saving address.": {
    "pl": "Nie udało się zapisać adresu.",
    "en": "Could not save the address."
  },
  "Address deleted.": {
    "pl": "Adres został usunięty.",
    "en": "Address deleted."
  },
  "Could not delete address.": {
    "pl": "Nie udało się usunąć adresu.",
    "en": "Could not delete the address."
  },
  "Please provide a reason for your request.": {
    "pl": "Podaj powód zgłoszenia.",
    "en": "Please provide a reason for your request."
  },
  "Your issue has been reported successfully.": {
    "pl": "Zgłoszenie zostało wysłane.",
    "en": "Your issue has been submitted."
  },
  "Details updated successfully.": {
    "pl": "Dane zostały zaktualizowane.",
    "en": "Details updated."
  },
  "Could not update details.": {
    "pl": "Nie udało się zaktualizować danych.",
    "en": "Could not update details."
  },
  "Password changed successfully.": {
    "pl": "Hasło zostało zmienione.",
    "en": "Password changed."
  },
  "Code copied to clipboard!": {
    "pl": "Skopiowano kod.",
    "en": "Code copied."
  },
  "Failed to copy code.": {
    "pl": "Nie udało się skopiować kodu.",
    "en": "Could not copy the code."
  },
  "Planszówki na wspólny czas.": { "pl": "Planszówki na wspólny czas.", "en": "Board games, better together." },
  "Stefana Banacha 22, Łódź, Polska": { "pl": "Stefana Banacha 22, Łódź, Polska", "en": "Stefana Banacha 22, Łódź, Poland" },
  "Sklep": { "pl": "Sklep", "en": "Shop" },
  "© Planszowo, wszelkie prawa zastrzeżone": { "pl": "© Planszowo, wszelkie prawa zastrzeżone", "en": "© Planszowo, all rights reserved" },
  "Wybierz grę.": { "pl": "Wybierz grę.", "en": "Choose a game." },
  "Znajdź kolejny ulubiony tytuł.": { "pl": "Znajdź kolejny ulubiony tytuł.", "en": "Find your next favourite game." },
  "Wybrany tytuł": { "pl": "Wybrany tytuł", "en": "Featured game" },
  "Nie znaleziono gier": { "pl": "Nie znaleziono gier", "en": "No games found" },
  "Gry planszowe": { "pl": "Gry planszowe", "en": "Board games" },
  "Send Reset Link": { "pl": "Wyślij link do resetowania", "en": "Send reset link" },
  "View and manage your recent orders": { "pl": "Przeglądaj i zarządzaj ostatnimi zamówieniami", "en": "View and manage your recent orders" },
  "Loading orders...": { "pl": "Ładowanie zamówień...", "en": "Loading orders..." },
  "Order ID:": { "pl": "Numer zamówienia:", "en": "Order ID:" },
  "Status": { "pl": "Status", "en": "Status" },
  "You haven't placed any orders yet.": { "pl": "Nie masz jeszcze żadnych zamówień.", "en": "You haven't placed any orders yet." },
  "Your Saved Addresses": { "pl": "Zapisane adresy", "en": "Your saved addresses" },
  "Manage your delivery information": { "pl": "Zarządzaj danymi dostawy", "en": "Manage your delivery information" },
  "Zip Code": { "pl": "Kod pocztowy", "en": "ZIP code" },
  "Available codes for your purchases": { "pl": "Kody dostępne przy zakupach", "en": "Available codes for your purchases" },
  "Loading codes...": { "pl": "Ładowanie kodów...", "en": "Loading codes..." },
  "Wykorzystany": { "pl": "Wykorzystany", "en": "Used" },
  "You don't have any discount codes yet.": { "pl": "Nie masz jeszcze kodów rabatowych.", "en": "You don't have any discount codes yet." },
  "Email Address (from order)": { "pl": "Adres e-mail z zamówienia", "en": "Email address (from order)" },
  "Issue Type": { "pl": "Rodzaj zgłoszenia", "en": "Issue type" },
  "Reason / Justification": { "pl": "Powód / uzasadnienie", "en": "Reason / justification" },
  "Please note:": { "pl": "Uwaga:", "en": "Please note:" },
  "Admin Panel": { "pl": "Panel administratora", "en": "Admin panel" },
  "Product Management": { "pl": "Zarządzanie produktami", "en": "Product management" },
  "Designer Management": { "pl": "Zarządzanie projektantami", "en": "Designer management" },
  "Tag Management": { "pl": "Zarządzanie tagami", "en": "Tag management" },
  "Issue Management": { "pl": "Zarządzanie zgłoszeniami", "en": "Issue management" },
  "Review Management": { "pl": "Zarządzanie opiniami", "en": "Review management" },
  "Administrator": { "pl": "Administrator", "en": "Administrator" },
  "Administrative Information": { "pl": "Informacje administracyjne", "en": "Administrative information" },
  "Admin Email": { "pl": "E-mail administratora", "en": "Admin email" },
  "Role": { "pl": "Rola", "en": "Role" },
  "Security & Access": { "pl": "Bezpieczeństwo i dostęp", "en": "Security & access" },
  "Admin Password": { "pl": "Hasło administratora", "en": "Admin password" },
  "Add New Designer": { "pl": "Dodaj projektanta", "en": "Add new designer" },
  "Edit Designer": { "pl": "Edytuj projektanta", "en": "Edit designer" },
  "Fetching designers data...": { "pl": "Pobieranie danych projektantów...", "en": "Loading designer data..." },
  "Add Designer": { "pl": "Dodaj projektanta", "en": "Add designer" },
  "No designers found.": { "pl": "Nie znaleziono projektantów.", "en": "No designers found." },
  "Delete Designer": { "pl": "Usuń projektanta", "en": "Delete designer" },
  "Create Tag Promotion": { "pl": "Utwórz promocję dla tagu", "en": "Create tag promotion" },
  "Create Discount Code": { "pl": "Utwórz kod rabatowy", "en": "Create discount code" },
  "Select Users": { "pl": "Wybierz użytkowników", "en": "Select users" },
  "Select All": { "pl": "Zaznacz wszystkich", "en": "Select all" },
  "No users found matching your search.": { "pl": "Nie znaleziono użytkowników pasujących do wyszukiwania.", "en": "No users found matching your search." },
  "Registered:": { "pl": "Data rejestracji:", "en": "Registered:" },
  "Loading issues...": { "pl": "Ładowanie zgłoszeń...", "en": "Loading issues..." },
  "No issues found matching these filters.": { "pl": "Nie znaleziono zgłoszeń dla wybranych filtrów.", "en": "No issues found matching these filters." },
  "Issue #": { "pl": "Zgłoszenie nr ", "en": "Issue #" },
  "Customer Email": { "pl": "E-mail klienta", "en": "Customer email" },
  "Date Reported": { "pl": "Data zgłoszenia", "en": "Date reported" },
  "Order ID": { "pl": "Numer zamówienia", "en": "Order ID" },
  "Update Issue Status:": { "pl": "Zmień status zgłoszenia:", "en": "Update issue status:" },
  "Customer Order History": { "pl": "Historia zamówień klienta", "en": "Customer order history" },
  "Loading clients and orders...": { "pl": "Ładowanie klientów i zamówień...", "en": "Loading clients and orders..." },
  "No customers found matching these filters.": { "pl": "Nie znaleziono klientów pasujących do filtrów.", "en": "No customers found matching these filters." },
  "Deleted": { "pl": "Usunięto", "en": "Deleted" },
  "Registered": { "pl": "Zarejestrowano", "en": "Registered" },
  "Orders": { "pl": "Zamówienia", "en": "Orders" },
  "Total Volume": { "pl": "Łączna wartość", "en": "Total volume" },
  "This customer hasn't placed any orders yet.": { "pl": "Ten klient nie złożył jeszcze żadnego zamówienia.", "en": "This customer hasn't placed any orders yet." },
  "Price (PLN)": { "pl": "Cena (PLN)", "en": "Price (PLN)" },
  "Stock": { "pl": "Stan magazynowy", "en": "Stock" },
  "Release Date": { "pl": "Data wydania", "en": "Release date" },
  "Product Image": { "pl": "Zdjęcie gry", "en": "Product image" },
  "Click to upload": { "pl": "Kliknij, aby przesłać", "en": "Click to upload" },
  "or drag and drop": { "pl": "lub przeciągnij i upuść", "en": "or drag and drop" },
  "PNG, JPG, WEBP": { "pl": "PNG, JPG, WEBP", "en": "PNG, JPG, WEBP" },
  "Category": { "pl": "Kategoria", "en": "Category" },
  "Hide product from public store": { "pl": "Ukryj grę w sklepie", "en": "Hide product from public store" },
  "Edit Product": { "pl": "Edytuj grę", "en": "Edit product" },
  "Manage product information": { "pl": "Zarządzaj informacjami o grze", "en": "Manage product information" },
  "Loading data...": { "pl": "Ładowanie danych...", "en": "Loading data..." },
  "The product will not be visible to customers in the store.": { "pl": "Gra nie będzie widoczna dla klientów sklepu.", "en": "The product will not be visible to customers in the store." },
  "Fetching catalog data...": { "pl": "Pobieranie danych katalogu...", "en": "Loading catalogue..." },
  "Import": { "pl": "Importuj", "en": "Import" },
  "No products found in this category.": { "pl": "Nie znaleziono gier w tej kategorii.", "en": "No products found in this category." },
  "Stan:": { "pl": "Stan:", "en": "Stock:" },
  "Import Products via CSV": { "pl": "Importuj gry z pliku CSV", "en": "Import products via CSV" },
  "Click to select": { "pl": "Kliknij, aby wybrać", "en": "Click to select" },
  "Only .csv formats are supported": { "pl": "Obsługiwane są tylko pliki .csv", "en": "Only .csv files are supported" },
  "Delete Product": { "pl": "Usuń grę", "en": "Delete product" },
  "Anuluj": { "pl": "Anuluj", "en": "Cancel" },
  "Fetching reviews data...": { "pl": "Pobieranie opinii...", "en": "Loading reviews..." },
  "Delete Review": { "pl": "Usuń opinię", "en": "Delete review" },
  "Tag Name": { "pl": "Nazwa tagu", "en": "Tag name" },
  "Edit Tag": { "pl": "Edytuj tag", "en": "Edit tag" },
  "Fetching tags data...": { "pl": "Pobieranie tagów...", "en": "Loading tags..." },
  "Add Tag": { "pl": "Dodaj tag", "en": "Add tag" },
  "No tags found.": { "pl": "Nie znaleziono tagów.", "en": "No tags found." },
  "Delete Tag": { "pl": "Usuń tag", "en": "Delete tag" },
  "TODO Board": { "pl": "Tablica zadań", "en": "Task board" },
  "Add Task": { "pl": "Dodaj zadanie", "en": "Add task" },
  "Fetching tasks...": { "pl": "Ładowanie zadań...", "en": "Loading tasks..." },
  "To Do": { "pl": "Do zrobienia", "en": "To do" },
  "No tasks": { "pl": "Brak zadań", "en": "No tasks" },
  "In Progress": { "pl": "W trakcie", "en": "In progress" },
  "Done": { "pl": "Gotowe", "en": "Done" },
  "Title": { "pl": "Tytuł", "en": "Title" },
  "Fetching user directory...": { "pl": "Pobieranie listy użytkowników...", "en": "Loading user directory..." },
  "Add Admin": { "pl": "Dodaj administratora", "en": "Add admin" },
  "No users found matching these filters.": { "pl": "Nie znaleziono użytkowników pasujących do filtrów.", "en": "No users found matching these filters." },
  "Active": { "pl": "Aktywny", "en": "Active" },
  "Delete User Account": { "pl": "Usuń konto użytkownika", "en": "Delete user account" },
  "Add Admin Account": { "pl": "Dodaj konto administratora", "en": "Add admin account" },
  "Loading your cart...": { "pl": "Ładowanie koszyka...", "en": "Loading your cart..." },
  "Price": { "pl": "Cena", "en": "Price" },
  "Clear Cart": { "pl": "Wyczyść koszyk", "en": "Clear cart" },
  "Subtotals:": { "pl": "Suma częściowa:", "en": "Subtotals:" },
  "Product discounts:": { "pl": "Rabaty na produkty:", "en": "Product discounts:" },
  "Shipping cost:": { "pl": "Koszt dostawy:", "en": "Shipping cost:" },
  "Discount code:": { "pl": "Kod rabatowy:", "en": "Discount code:" },
  "Totals:": { "pl": "Razem:", "en": "Totals:" },
  "Calculate Shipping": { "pl": "Oblicz koszt dostawy", "en": "Calculate shipping" },
  "Choose from saved addresses": { "pl": "Wybierz zapisany adres", "en": "Choose from saved addresses" },
  "Apt No.": { "pl": "Nr lokalu", "en": "Apt. no." },
  "Go Shopping": { "pl": "Wróć do sklepu", "en": "Go shopping" },
  "Loading checkout data...": { "pl": "Ładowanie danych zamówienia...", "en": "Loading checkout data..." },
  "1. Personal Information": { "pl": "1. Dane osobowe", "en": "1. Personal information" },
  "Email Address is required": { "pl": "Adres e-mail jest wymagany", "en": "Email address is required" },
  "Phone Number is required": { "pl": "Numer telefonu jest wymagany", "en": "Phone number is required" },
  "2. Delivery Method": { "pl": "2. Metoda dostawy", "en": "2. Delivery method" },
  "Street is required": { "pl": "Ulica jest wymagana", "en": "Street is required" },
  "Building No. is required": { "pl": "Numer budynku jest wymagany", "en": "Building number is required" },
  "City is required": { "pl": "Miasto jest wymagane", "en": "City is required" },
  "Items Subtotal:": { "pl": "Suma produktów:", "en": "Items subtotal:" },
  "Order Summary Details": { "pl": "Szczegóły zamówienia", "en": "Order summary details" },
  "Personal details:": { "pl": "Dane osobowe:", "en": "Personal details:" },
  "Enter BLIK code": { "pl": "Wpisz kod BLIK", "en": "Enter BLIK code" },
  "Please make a transfer to the following account:": { "pl": "Wykonaj przelew na poniższy rachunek:", "en": "Please make a transfer to the following account:" },
  "Account:": { "pl": "Konto:", "en": "Account:" },
  "Title:": { "pl": "Tytuł:", "en": "Title:" },
  "Please transfer the exact amount to complete your order:": { "pl": "Aby dokończyć zamówienie, przelej dokładnie tę kwotę:", "en": "Please transfer the exact amount to complete your order:" },
  "Contact Us": { "pl": "Skontaktuj się z nami", "en": "Contact us" },
  "Contact": { "pl": "Kontakt", "en": "Contact" },
  "Get in Touch": { "pl": "Napisz do nas", "en": "Get in touch" },
  "Stefana Banacha 22, Lodz, Poland": { "pl": "Stefana Banacha 22, Łódź, Polska", "en": "Stefana Banacha 22, Łódź, Poland" },
  "Send Us a Message": { "pl": "Wyślij nam wiadomość", "en": "Send us a message" },
  "Projektant": { "pl": "Projektant", "en": "Designer" },
  "Data wydania": { "pl": "Data wydania", "en": "Release date" },
  "Kategorie": { "pl": "Kategorie", "en": "Categories" },
  "Tagi": { "pl": "Tagi", "en": "Tags" },
  "Brak przypisanych kategorii": { "pl": "Brak przypisanych kategorii", "en": "No categories assigned" },
  "Zaloguj się": { "pl": "Zaloguj się", "en": "Sign in" },
  "Ta gra nie ma jeszcze ocen": { "pl": "Ta gra nie ma jeszcze ocen", "en": "This game has no ratings yet" },
  "This game has no ratings yet": { "pl": "Ta gra nie ma jeszcze ocen", "en": "This game has no ratings yet" }
}
const dictionaryKeys = Object.keys(dictionary).sort((a, b) => b.length - a.length)
const isWordCharacter = (character) => Boolean(character) && /[\p{L}\p{N}_]/u.test(character)

export function t(value) {
  const source = String(value ?? "")
  const locale = language.value === "en" ? "en" : "pl"
  if (dictionary[source]) return dictionary[source][locale]

  let output = ""
  let index = 0
  while (index < source.length) {
    const previous = source[index - 1]
    const match = dictionaryKeys.find((key) => {
      if (!source.startsWith(key, index)) return false
      const next = source[index + key.length]
      return !isWordCharacter(previous) && (!isWordCharacter(next) || !isWordCharacter(key.at(-1)))
    })
    if (match) {
      output += dictionary[match][locale]
      index += match.length
    } else {
      output += source[index]
      index += 1
    }
  }
  return output
}
let languageTransitionTimer
let pendingLanguage = null

export function setLanguage(next) {
  if (next !== "pl" && next !== "en") return
  const root = document.documentElement
  window.clearTimeout(languageTransitionTimer)
  if (next === language.value) {
    pendingLanguage = null
    root.classList.remove("language-fade-out", "language-fade-in")
    return
  }
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
    pendingLanguage = null
    root.classList.remove("language-fade-out", "language-fade-in")
    language.value = next
    return
  }
  pendingLanguage = next
  root.classList.remove("language-fade-in", "language-fade-out")
  root.classList.add("language-fade-out")
  languageTransitionTimer = window.setTimeout(() => {
    language.value = next
    pendingLanguage = null
    root.classList.remove("language-fade-out")
    root.classList.add("language-fade-in")
    languageTransitionTimer = window.setTimeout(() => root.classList.remove("language-fade-in"), 240)
  }, 110)
}
watch(language,next=>{localStorage.setItem("planszowo-language",next);document.documentElement.lang=next;document.title=next==="pl"?"Planszowo - sklep z planszówkami":"Planszowo - board game shop"},{immediate:true})
