 using API.Data;
 using Microsoft.EntityFrameworkCore.Infrastructure;
 using Microsoft.EntityFrameworkCore.Migrations;

 namespace API.LocalMigrations;

 [DbContext(typeof(LocalAppDbContext))]
 [Migration("20261202100000_AddBoardGameProductTags")]
 public sealed class AddBoardGameProductTags : Migration
 {
     protected override void Up(MigrationBuilder migrationBuilder)
     {
         migrationBuilder.Sql("""
             INSERT INTO tag (nazwa_tagu)
             SELECT wanted.nazwa
             FROM (VALUES
                 ('Ekonomiczna'), ('Negocjacyjna'), ('Handel'), ('Rozwój'),
                 ('Wyobraźnia'), ('Skojarzenia'), ('Abstrakcyjna'), ('Trasy kolejowe'),
                 ('Imprezowa'), ('Słowna'), ('Kryminalna'), ('Taktyczna'),
                 ('Karciana'), ('Cywilizacyjna'), ('Szybka'), ('Spostrzegawczość'),
                 ('Mitologia'), ('Kampania'), ('Kafelki')
             ) AS wanted(nazwa)
             WHERE NOT EXISTS (SELECT 1 FROM tag t WHERE t.nazwa_tagu = wanted.nazwa);

             INSERT INTO tag_produkt (id_tagu, id_produktu)
             SELECT t.id_tagu, p.id_produktu
             FROM (VALUES
                 ('Monopoly Classic', 'Ekonomiczna'), ('Monopoly Classic', 'Negocjacyjna'), ('Monopoly Classic', 'Rodzinne'),
                 ('Catan', 'Strategiczne'), ('Catan', 'Handel'), ('Catan', 'Rozwój'), ('Catan', 'Rodzinne'),
                 ('Dixit', 'Rodzinne'), ('Dixit', 'Wyobraźnia'), ('Dixit', 'Skojarzenia'), ('Dixit', 'Imprezowa'),
                 ('Azul', 'Strategiczne'), ('Azul', 'Abstrakcyjna'), ('Azul', 'Rodzinne'),
                 ('Wsiąść do pociągu: Europa', 'Strategiczne'), ('Wsiąść do pociągu: Europa', 'Trasy kolejowe'), ('Wsiąść do pociągu: Europa', 'Rodzinne'),
                 ('Tajniacy', 'Imprezowa'), ('Tajniacy', 'Dedukcja'), ('Tajniacy', 'Słowna'),
                 ('Carcassonne', 'Strategiczne'), ('Carcassonne', 'Rodzinne'), ('Carcassonne', 'Kafelki'),
                 ('7 Cudów Świata', 'Strategiczne'), ('7 Cudów Świata', 'Karciana'), ('7 Cudów Świata', 'Cywilizacyjna'),
                 ('Scrabble Original', 'Słowna'), ('Scrabble Original', 'Rodzinne'),
                 ('Dobble', 'Imprezowa'), ('Dobble', 'Szybka'), ('Dobble', 'Spostrzegawczość'),
                 ('Kolejka', 'PRL'), ('Kolejka', 'Historyczne'), ('Kolejka', 'Rodzinne'),
                 ('Reglamentacja. Gra na kartki', 'PRL'), ('Reglamentacja. Gra na kartki', 'Negocjacyjna'), ('Reglamentacja. Gra na kartki', 'Historyczne'),
                 ('Neuroshima HEX! 3.0', 'Taktyczna'), ('Neuroshima HEX! 3.0', 'Postapokalipsa'), ('Neuroshima HEX! 3.0', 'Strategiczne'),
                 ('Robinson Crusoe: Przygoda na Przeklętej Wyspie', 'Kooperacyjne'), ('Robinson Crusoe: Przygoda na Przeklętej Wyspie', 'Przetrwanie'), ('Robinson Crusoe: Przygoda na Przeklętej Wyspie', 'Przygodowe'),
                 ('Detektyw: Kryminalna Gra Planszowa', 'Dedukcja'), ('Detektyw: Kryminalna Gra Planszowa', 'Kryminalna'), ('Detektyw: Kryminalna Gra Planszowa', 'Kooperacyjne'),
                 ('Nemesis', 'Science fiction'), ('Nemesis', 'Przetrwanie'), ('Nemesis', 'Kooperacyjne'),
                 ('Lords of Hellas', 'Fantasy'), ('Lords of Hellas', 'Strategiczne'), ('Lords of Hellas', 'Mitologia'),
                 ('Tainted Grail: Upadek Avalonu', 'Fantasy'), ('Tainted Grail: Upadek Avalonu', 'Kooperacyjne'), ('Tainted Grail: Upadek Avalonu', 'Kampania'),
                 ('Wiedźmin: Stary Świat', 'Fantasy'), ('Wiedźmin: Stary Świat', 'Przygodowe'), ('Wiedźmin: Stary Świat', 'Polski projektant'),
                 ('Frostpunk: The Board Game', 'Przetrwanie'), ('Frostpunk: The Board Game', 'Kooperacyjne'), ('Frostpunk: The Board Game', 'Strategiczne')
             ) AS wanted(nazwa_produktu, nazwa_tagu)
             JOIN produkt p ON p.nazwa_produktu = wanted.nazwa_produktu
             JOIN tag t ON t.nazwa_tagu = wanted.nazwa_tagu
             WHERE NOT EXISTS (
                 SELECT 1 FROM tag_produkt current_tag
                 WHERE current_tag.id_tagu = t.id_tagu
                   AND current_tag.id_produktu = p.id_produktu
             );
             """);
     }

     protected override void Down(MigrationBuilder migrationBuilder)
     {
         // Keep these additive tags and links on downgrade to avoid deleting pre-existing catalog data.
         migrationBuilder.Sql("SELECT 1;");
     }
 }
