package com.theguardian.multimedia.archivehunter

import java.time.ZonedDateTime
import com.sksamuel.elastic4s.http.{
  ElasticClient,
  ElasticError,
  RequestFailure,
  RequestSuccess,
  Response
}
import com.sksamuel.elastic4s.http.index.CreateIndexResponse
import com.sksamuel.elastic4s.http.update.UpdateResponse
import com.theguardian.multimedia.archivehunter.common._
import com.theguardian.multimedia.archivehunter.common.cmn_models._
import org.mockito.invocation.InvocationOnMock
import org.mockito.stubbing.Answer
import org.specs2.mock.Mockito
import org.specs2.mutable._
import scala.concurrent.{Await, Future}
import scala.concurrent.ExecutionContext.Implicits.global
import scala.concurrent.duration._

class IndexerSpec extends Specification with Mockito {

  private val documentId = "sfdfsdjfsdhjfsd"

  private def testEntry = ArchiveEntry(
    documentId,
    "mybucket",
    "path/to/my/file",
    Some("abcde"),
    Some("region"),
    Some("ext"),
    12345L,
    ZonedDateTime.now(),
    "etag_here",
    MimeType("application", "octet-stream"),
    proxied = false,
    storageClass = StorageClass.STANDARD,
    Seq(),
    false,
    None
  )

  private def clientReturning[T](
                                  response: Response[T]
                                ): ElasticClient = {
    org.mockito.Mockito.mock(
      classOf[ElasticClient],
      new Answer[AnyRef] {
        override def answer(
                             invocation: InvocationOnMock
                           ): AnyRef = {
          if (invocation.getMethod.getName == "execute") {
            Future.successful(response)
          } else {
            org.mockito.Mockito.RETURNS_DEFAULTS
              .answer(invocation)
          }
        }
      }
    )
  }

  private def errorResponse(
                             status: Int,
                             errorType: String,
                             reason: String
                           ): RequestFailure = {
    RequestFailure(
      status,
      None,
      Map.empty,
      ElasticError(
        errorType,
        reason,
        None,
        None,
        None,
        Seq(),
        None
      )
    )
  }

  "Indexer.indexSingleItem" should {

    "return the ID of a successfully indexed item" in {
      val updateResponse = mock[UpdateResponse]
      updateResponse.id returns documentId

      implicit val client: ElasticClient =
        clientReturning(
          RequestSuccess(
            201,
            None,
            Map.empty,
            updateResponse
          )
        )

      val indexer = new Indexer("testindex")

      val result = Await.result(
        indexer.indexSingleItem(testEntry),
        5.seconds
      )

      result must beRight(documentId)
    }

    "return a conflict error for HTTP 409" in {
      val reason = "Version conflict"

      implicit val client: ElasticClient =
        clientReturning(
          errorResponse(
            409,
            "version_conflict_engine_exception",
            reason
          )
        )

      val indexer = new Indexer("testindex")

      val result = Await.result(
        indexer.indexSingleItem(testEntry),
        5.seconds
      )

      result must beLeft(
        ConflictError(documentId, reason)
      )
    }

    "return an unexpected return code for HTTP 500" in {
      val reason = "Internal server error"

      implicit val client: ElasticClient =
        clientReturning(
          errorResponse(
            500,
            "internal_server_error",
            reason
          )
        )

      val indexer = new Indexer("testindex")

      val result = Await.result(
        indexer.indexSingleItem(testEntry),
        5.seconds
      )

      result must beLeft(
        UnexpectedReturnCode(
          documentId,
          500,
          Some(reason)
        )
      )
    }
  }

  "Indexer.newIndex" should {

    "return a failure if the index already exists" in {
      implicit val client: ElasticClient =
        clientReturning(
          errorResponse(
            400,
            "resource_already_exists_exception",
            "Index already exists"
          )
        )

      val indexer = new Indexer("testindexexisting")

      val result = Await.result(
        indexer.newIndex(2, 3),
        5.seconds
      )

      result must beFailedTry
    }

    "successfully create a new index" in {
      val response = CreateIndexResponse(true, true)

      implicit val client: ElasticClient =
        clientReturning(
          RequestSuccess(
            200,
            None,
            Map.empty,
            response
          )
        )

      val indexer = new Indexer("testindexnewname")

      val result = Await.result(
        indexer.newIndex(2, 3),
        5.seconds
      )

      result must beSuccessfulTry(response)
    }
  }
}
