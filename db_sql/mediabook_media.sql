-- MySQL dump 10.13  Distrib 8.0.43, for Win64 (x86_64)
--
-- Host: localhost    Database: mediabook
-- ------------------------------------------------------
-- Server version	9.1.0

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `media`
--

DROP TABLE IF EXISTS `media`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `media` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(255) NOT NULL,
  `tmdb_id` varchar(50) DEFAULT NULL,
  `media_type` enum('Filme','Série','Livro','Anime') NOT NULL,
  `poster_url` varchar(255) DEFAULT NULL,
  `release_year` year DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `user_id` int NOT NULL DEFAULT '1',
  `status` varchar(50) DEFAULT 'planning',
  PRIMARY KEY (`id`),
  UNIQUE KEY `tmdb_id` (`tmdb_id`)
) ENGINE=MyISAM AUTO_INCREMENT=28 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `media`
--

LOCK TABLES `media` WRITE;
/*!40000 ALTER TABLE `media` DISABLE KEYS */;
INSERT INTO `media` VALUES (1,'Stranger Things',NULL,'','https://image.tmdb.org/t/p/w500/7EZcuL3GuiNvwn5RlKLaWazzekL.jpg',2016,'2025-12-03 10:30:18',2,'planning'),(2,'Stranger Things',NULL,'','https://image.tmdb.org/t/p/w500/7EZcuL3GuiNvwn5RlKLaWazzekL.jpg',2016,'2025-12-03 10:50:18',2,'planning'),(3,'Tron: Ares',NULL,'','https://image.tmdb.org/t/p/w500/zRjRAxrPA4JFadT6SQaV3N10ZcO.jpg',2025,'2025-12-03 11:15:19',2,'planning'),(4,'Zootopia 2',NULL,'','https://image.tmdb.org/t/p/w500/fthvYnjERbXt3ILjLjHpPNd5IVJ.jpg',2025,'2025-12-03 11:15:44',2,'watching'),(5,'A Família do Futuro',NULL,'','https://image.tmdb.org/t/p/w500/uR9rV69x4saB2vh9yfgQ5PA5E0r.jpg',2007,'2025-12-03 22:21:18',2,'watching'),(6,'Coraline e o Mundo Secreto',NULL,'','https://image.tmdb.org/t/p/w500/rranXmvqPT4NoXzmxhFtXr9nNYT.jpg',2009,'2025-12-03 22:24:43',2,'completed'),(7,'Stranger Things',NULL,'','https://via.placeholder.com/300x450?text=Capa+Indisponivel',NULL,'2025-12-03 23:41:01',2,NULL),(8,'Tron: Ares',NULL,'','https://via.placeholder.com/300x450?text=Capa+Indisponivel',NULL,'2025-12-04 00:21:29',2,NULL),(9,'O Troll da Montanha 2',NULL,'','https://via.placeholder.com/300x450?text=Capa+Indisponivel',NULL,'2025-12-04 00:22:08',2,NULL),(10,'IT: Bem-Vindos a Derry',NULL,'','https://via.placeholder.com/300x450?text=Capa+Indisponivel',NULL,'2025-12-04 00:32:06',2,NULL),(11,'Avatar: Fogo e Cinzas',NULL,'','https://via.placeholder.com/300x450?text=Capa+Indisponivel',NULL,'2025-12-04 00:33:53',2,NULL),(12,'Drácula - Uma História de Amor Eterno',NULL,'','https://via.placeholder.com/300x450?text=Capa+Indisponivel',NULL,'2025-12-04 00:34:05',2,NULL),(13,'Predador: Terras Selvagens',NULL,'','https://via.placeholder.com/300x450?text=Capa+Indisponivel',NULL,'2025-12-04 00:39:06',2,NULL),(14,'Tron: Ares',NULL,'','https://via.placeholder.com/300x450?text=Capa+Indisponivel',NULL,'2025-12-04 00:43:39',2,'planning'),(15,'Kill Bill: Volume 1',NULL,'','https://via.placeholder.com/300x450?text=Capa+Indisponivel',NULL,'2025-12-04 01:22:20',2,'planning'),(16,'Zootopia 2',NULL,'','https://via.placeholder.com/300x450?text=Capa+Indisponivel',NULL,'2025-12-04 03:32:11',2,'planning'),(17,'Stranger Things',NULL,'','https://via.placeholder.com/300x450?text=Capa+Indisponivel',NULL,'2025-12-04 03:36:25',2,'planning'),(18,'Zootopia 2',NULL,'','https://via.placeholder.com/300x450?text=Capa+Indisponivel',NULL,'2025-12-04 03:38:39',2,'planning'),(19,'Bugonia',NULL,'','https://via.placeholder.com/300x450?text=Capa+Indisponivel',NULL,'2025-12-04 03:44:31',2,'planning'),(20,'Stranger Things',NULL,'','https://via.placeholder.com/300x450?text=Capa+Indisponivel',NULL,'2025-12-04 03:50:49',2,'planning'),(21,'O Troll da Montanha 2',NULL,'','https://via.placeholder.com/300x450?text=Capa+Indisponivel',NULL,'2025-12-04 03:50:53',2,'planning'),(22,'Stranger Things',NULL,'','https://via.placeholder.com/300x450?text=Capa+Indisponivel',NULL,'2025-12-04 03:53:19',2,'planning'),(23,'Tron: Ares',NULL,'',NULL,NULL,'2025-12-04 04:13:48',2,'planning'),(24,'Wicked: Parte II',NULL,'',NULL,NULL,'2025-12-04 04:15:13',2,'planning'),(25,'Stranger Things',NULL,'',NULL,NULL,'2025-12-04 04:26:20',2,'planning'),(26,'One Piece',NULL,'',NULL,NULL,'2025-12-04 04:53:44',2,'planning'),(27,'Tron: Ares',NULL,'',NULL,NULL,'2025-12-04 20:33:56',2,'planning');
/*!40000 ALTER TABLE `media` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2025-12-04 17:55:36
