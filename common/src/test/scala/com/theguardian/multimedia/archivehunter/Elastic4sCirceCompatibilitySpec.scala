package com.theguardian.multimedia.archivehunter

import com.sksamuel.elastic4s.Hit
import com.sksamuel.elastic4s.circe._
import io.circe.generic.auto._
import io.circe.parser.parse
import org.specs2.mock.Mockito
import org.specs2.mutable.Specification

object Elastic4sCirceCompatibilitySpec {
  case class TestDocument(
    id: String,
    name: String,
    size: Long,
    description: Option[String]
  )
}

class Elastic4sCirceCompatibilitySpec
    extends Specification with Mockito {

  import Elastic4sCirceCompatibilitySpec._

  private val document =
    TestDocument("123", "archive.mov", 12345L, Some("Example"))

  private val documentJson =
    """{"id":"123","name":"archive.mov","size":12345,"description":"Example"}"""

  "Elastic4s Circe Indexable" should {

    "serialize a document using the default printer" in {
      val indexable = indexableWithCirce[TestDocument]
      indexable.json(document) mustEqual documentJson
    }

    "preserve optional fields" in {
      val indexable = indexableWithCirce[TestDocument]
      val result = indexable.json(document.copy(description = None))

      result mustEqual
        """{"id":"123","name":"archive.mov","size":12345,"description":null}"""
    }

    "preserve escaped characters" in {
      val indexable = indexableWithCirce[TestDocument]
      val original = document.copy(name = "archive \"test\"\n.mov")
      val encoded = indexable.json(original)

      parse(encoded).flatMap(_.as[TestDocument]) must beRight(original)
    }
  }

  "Elastic4s Circe HitReader" should {

    "decode a valid Elasticsearch hit" in {
      val hit = mock[Hit]
      hit.sourceAsString returns documentJson

      hitReaderWithCirce[TestDocument]
        .read(hit) must beSuccessfulTry(document)
    }

    "reject malformed JSON" in {
      val hit = mock[Hit]
      hit.sourceAsString returns """{"id":"""

      hitReaderWithCirce[TestDocument]
        .read(hit) must beFailedTry
    }

    "reject an incompatible document" in {
      val hit = mock[Hit]
      hit.sourceAsString returns """{"id":123}"""

      hitReaderWithCirce[TestDocument]
        .read(hit) must beFailedTry
    }
  }

  "Elastic4s Circe AggReader" should {

    "decode a valid aggregation result" in {
      aggReaderWithCirce[TestDocument]
        .read(documentJson) must beSuccessfulTry(document)
    }

    "reject malformed aggregation JSON" in {
      aggReaderWithCirce[TestDocument]
        .read("{") must beFailedTry
    }

    "reject an incompatible aggregation result" in {
      aggReaderWithCirce[TestDocument]
        .read("""{"size":"invalid"}""") must beFailedTry
    }
  }
}
